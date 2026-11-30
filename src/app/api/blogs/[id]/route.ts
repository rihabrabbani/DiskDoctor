import { NextRequest, NextResponse } from 'next/server';
import clientPromise, { DB_NAME, COLLECTION_NAME } from '@/lib/mongodb';

// Read-only. Write handlers (PUT, DELETE) were removed in R1.1 (security).
// GET - Get specific blog by ID or slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const blogsCollection = db.collection(COLLECTION_NAME);

    const { id } = await params;

    // Try slug first, then fall back to id (UUID)
    let blog = await blogsCollection.findOne({ slug: id });
    if (!blog) {
      blog = await blogsCollection.findOne({ id });
    }

    if (!blog) {
      return NextResponse.json({
        success: false,
        message: 'Blog not found'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      blog
    });
  } catch (error) {
    console.error('Error fetching blog:', error);
    return NextResponse.json({
      success: false,
      message: 'Error fetching blog'
    }, { status: 500 });
  }
}
