import { NextResponse } from "next/server"
import { prisma } from "../../lib/db"

// POST /api/reports - Create a new lost or found report
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      type, // "lost" or "found"
      category,
      itemName,
      colour,
      brand,
      model,
      description,
      valueRange,
      campusArea,
      building,
      floor,
      roomNumber,
      landmark,
      dateLostOrFound,
      timeLostOrFound,
      photographs,
      reporterId,
      ...extra
    } = body

    // Validate required fields
    if (!type || !category || !itemName || !reporterId) {
      return NextResponse.json(
        { error: "Missing required fields: type, category, itemName, reporterId" },
        { status: 400 }
      )
    }

    // Validate type
    if (type !== "lost" && type !== "found") {
      return NextResponse.json(
        { error: "Invalid type. Must be 'lost' or 'found'" },
        { status: 400 }
      )
    }

    // Suggest priority based on item type and category
    const priorityMap: any = {
      "laptop": "critical",
      "smartphone": "critical",
      "id card": "critical",
      "wallet": "critical",
      "smartwatch": "important",
      "headphones": "important",
      "earbuds": "important",
      "calculator": "normal",
    }
    const lowerCategory = (category || "").toLowerCase()
    let suggestedPriority = "normal"
    for (const [key, val] of Object.entries(priorityMap)) {
      if (lowerCategory.includes(key)) {
        suggestedPriority = val
        break
      }
    }

    // Create item report
    const item = await prisma.item.create({
      data: {
        type,
        category,
        itemName,
        colour,
        brand,
        model,
        description,
        valueRange,
        status: "active",
        priority: suggestedPriority,
        campusArea,
        building,
        floor,
        roomNumber,
        landmark,
        reporterId,
        ...extra,
      },
      include: {
        reporter: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    return NextResponse.json(
      { success: true, item },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Create report error:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/reports - Fetch reports with filtering
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Build filter query
    const filter: any = {}
    
    // Type filter (lost/found)
    const type = searchParams.get("type")
    if (type) filter.type = type
    
    // Status filter
    const status = searchParams.get("status")
    if (status) filter.status = status
    
    // Category filter
    const category = searchParams.get("category")
    if (category) filter.category = category
    
    // Campus area filter
    const campusArea = searchParams.get("campusArea")
    if (campusArea) filter.campusArea = campusArea
    
    // Building filter
    const building = searchParams.get("building")
    if (building) filter.building = building
    
    // Priority filter
    const priority = searchParams.get("priority")
    if (priority) filter.priority = priority
    
    // Text search in item name
    const query = searchParams.get("q")
    if (query) {
      filter.itemName = { contains: query, mode: "insensitive" }
    }

    // Get pagination
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const skip = (page - 1) * limit

    // Fetch items with filtering
    const items = await prisma.item.findMany({
      where: filter,
      include: {
        reporter: {
          select: { id: true, name: true },
        },
        _count: {
          select: { claims: { where: { status: "approved" } } },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    })

    const total = await prisma.item.count({ where: filter })

    return NextResponse.json({
      success: true,
      items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error: any) {
    console.error("Fetch reports error:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
