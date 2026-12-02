import { NextResponse } from "next/server"
import { prisma } from "../../lib/db"
import { v4 as uuidv4 } from "uuid"

// POST /api/claims - Submit a new ownership claim
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      itemId,
      studentId,
      claimType, // "ownership" or "found"
      evidence, // Confidential ownership evidence
    } = body

    // Validate required fields
    if (!itemId || !studentId || !claimType) {
      return NextResponse.json(
        { error: "Missing required fields: itemId, studentId, claimType" },
        { status: 400 }
      )
    }

    // Verify item exists and is not recovered
    const item = await prisma.item.findUnique({
      where: { id: itemId },
      include: { claims: true },
    })

    if (!item) {
      return NextResponse.json(
        { error: "Item not found" },
        { status: 404 }
      )
    }

    if (item.status === "recovered") {
      return NextResponse.json(
        { error: "Cannot claim a recovered item" },
        { status: 400 }
      )
    }

    // Check for duplicate active claims from same student
    const existingClaim = await prisma.claim.findFirst({
      where: {
        itemId,
        studentId,
        status: { in: ["pending", "approved"] },
      },
    })

    if (existingClaim) {
      return NextResponse.json(
        { error: "You already have an active claim for this item" },
        { status: 409 }
      )
    }

    // Students cannot claim their own found reports
    if (item.type === "found" && item.reporterId === studentId) {
      return NextResponse.json(
        { error: "Students cannot claim their own found reports" },
        { status: 403 }
      )
    }

    // Create claim
    const claim = await prisma.claim.create({
      data: {
        id: uuidv4(),
        itemId,
        studentId,
        claimType,
        evidence,
        status: "pending",
      },
      include: {
        student: {
          select: { id: true, name: true, email: true },
        },
        item: {
          select: {
            id: true,
            type: true,
            itemName: true,
            status: true,
            priority: true,
          },
        },
      },
    })

    // If this is a found item and there are multiple claims, flag for review
    const activeClaims = await prisma.claim.count({
      where: { itemId, status: { in: ["pending", "approved"] } },
    })

    if (activeClaims >= 2) {
      // Flag item for administrator review
      await prisma.item.update({
        where: { id: itemId },
        data: { status: "under_review" },
      })
    }

    // Create notification for item owner/reporter
    if (item.reporterId && item.reporterId !== studentId) {
      await prisma.$executeRaw`
        INSERT INTO Notification (id, userId, type, title, message, relatedId)
        VALUES (uuid(), ${item.reporterId}, 'new_claim', 
          'New ownership claim', 
          'A new claim has been submitted for the ${item.type} item: ${item.itemName}',
          ${claim.id})
      `
    }

    return NextResponse.json(
      { success: true, claim },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Create claim error:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/claims - Fetch claims with filtering and permissions
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") // Filter by user
    const itemId = searchParams.get("itemId") // Filter by item
    const type = searchParams.get("type") // "ownership" or "found"
    const status = searchParams.get("status") // claim status

    const filter: any = {}

    if (userId) filter.studentId = userId
    if (itemId) filter.itemId = itemId
    if (type) filter.claimType = type
    if (status) filter.status = status

    const claims = await prisma.claim.findMany({
      where: filter,
      include: {
        student: {
          select: { id: true, name: true, email: true },
        },
        item: {
          select: {
            id: true,
            type: true,
            itemName: true,
            status: true,
            priority: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({
      success: true,
      claims,
    })
  } catch (error: any) {
    console.error("Fetch claims error:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT /api/claims/[id] - Admin review and approval/rejection of claim
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const claimId = searchParams.get("id")
    const body = await request.json()
    const { action, adminId, adminReason } = body

    if (!claimId || !action) {
      return NextResponse.json(
        { error: "Missing required fields: claimId, action" },
        { status: 400 }
      )
    }

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { error: "Invalid action. Must be 'approve' or 'reject'" },
        { status: 400 }
      )
    }

    // Check if user is admin
    const admin = await prisma.user.findUnique({
      where: { id: adminId },
      select: { id: true, role: true },
    })

    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized: Admin access required" },
        { status: 403 }
      )
    }

    // Fetch claim with item info
    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        item: {
          select: {
            id: true,
            type: true,
            itemName: true,
            status: true,
            reporterId: true,
            priority: true,
          },
        },
        student: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    if (!claim) {
      return NextResponse.json(
        { error: "Claim not found" },
        { status: 404 }
      )
    }

    // Prevent approving a recovered item
    if (claim.item.status === "recovered") {
      return NextResponse.json(
        { error: "Cannot approve claim for a recovered item" },
        { status: 400 }
      )
    }

    // If approving, set as successful recovery
    if (action === "approve") {
      // Check if item already has an approved claim
      const existingApproved = await prisma.claim.findFirst({
        where: {
          itemId: claim.itemId,
          status: "approved",
          NOT: { id: claimId }, // Exclude this claim
        },
      })

      if (existingApproved) {
        return NextResponse.json(
          { error: "This item already has an approved claim" },
          { status: 409 }
        )
      }

      // Approve the claim
      const updatedClaim = await prisma.claim.update({
        where: { id: claimId },
        data: { status: "approved" },
        include: {
          student: { select: { id: true, name: true, email: true } },
          item: {
            select: {
              id: true,
              type: true,
              itemName: true,
              status: true,
            },
          },
        },
      })

      // Mark item as recovered
      await prisma.item.update({
        where: { id: claim.itemId },
        data: { status: "recovered" },
      })

      // Create handover record and verification code
      await createRecoveryWorkflow(claim.itemId, adminId)

      // Create notification for claimant
      await prisma.$executeRaw`
        INSERT INTO Notification (id, userId, type, title, message, relatedId)
        VALUES (uuid(), ${claim.studentId}, 'claim_approved', 
          'Claim approved', 
          'Your ownership claim for "${claim.item.itemName}" has been approved.',
          ${claim.id})
      `

      // Create notification for reporter
      if (claim.item.reporterId && claim.item.reporterId !== claim.studentId) {
        await prisma.$executeRaw`
          INSERT INTO Notification (id, userId, type, title, message, relatedId)
          VALUES (uuid(), ${claim.item.reporterId}, 'claim_approved', 
            'Claim approved', 
            'The ownership claim for the ${claim.item.type} item "${claim.item.itemName}" has been approved.',
            ${claim.id})
        `
      }

      return NextResponse.json(
        { success: true, claim: updatedClaim },
        { status: 200 }
      )
    }

    // If rejecting
    const updatedClaim = await prisma.claim.update({
      where: { id: claimId },
      data: { status: "rejected" },
      include: {
        student: { select: { id: true, name: true, email: true } },
        item: {
          select: {
            id: true,
            type: true,
            itemName: true,
            status: true,
          },
        },
      },
    })

    // Create notification for claimant
    await prisma.$executeRaw`
      INSERT INTO Notification (id, userId, type, title, message, relatedId)
      VALUES (uuid(), ${claim.studentId}, 'claim_rejected', 
        'Claim rejected', 
        'Your ownership claim for "${claim.item.itemName}" has been rejected.',
        ${claim.id})
    `

    // If no more pending claims, restore item status
    const pendingClaims = await prisma.claim.count({
      where: { itemId: claim.itemId, status: "pending" },
    })

    if (pendingClaims === 0) {
      await prisma.item.update({
        where: { id: claim.itemId },
        data: { status: "active" },
      })
    }

    return NextResponse.json(
      { success: true, claim: updatedClaim },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Update claim error:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// Helper: Create recovery workflow (collection code)
async function createRecoveryWorkflow(itemId: string, adminId: string) {
  const crypto = await import("crypto")
  const code = crypto.randomBytes(3).toString("hex") // 6-char code
  const codeHash = crypto.createHash("sha256").update(code).digest("hex")

  // Store verification record
  await prisma.$executeRaw`
    INSERT INTO VerificationRecord (id, itemId, codeHash, expiresAt, maxAttempts)
    VALUES (uuid(), ${itemId}, ${codeHash}, DATE_ADD(NOW(), INTERVAL 24 HOUR), 3)
  `

  // Update item with recovery info
  await prisma.item.update({
    where: { id: itemId },
    data: { 
      status: "under_recovery",
      priority: "critical",
    },
  })
}
