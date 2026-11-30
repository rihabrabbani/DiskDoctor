import { NextResponse } from 'next/server';
import clientPromise, { DB_NAME, COLLECTION_NAME } from '@/lib/mongodb';

// Read-only. Write handlers (POST) were removed in R1.1 (security).
// GET - Get all blogs (published only)
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const blogsCollection = db.collection(COLLECTION_NAME);

    // Only published posts. The ?admin / ?status switches exposed drafts and were removed in R1.1.
    const query = { status: 'published' };

    const blogs = await blogsCollection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      blogs: blogs
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json({
      success: false,
      message: 'Error fetching blogs'
    }, { status: 500 });
  }
}
