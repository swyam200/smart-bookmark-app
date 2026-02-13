"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [title, setTitle] = useState("")
  const [url, setUrl] = useState("")
  const [bookmarks, setBookmarks] = useState<any[]>([])
  const [loading, setLoading] = useState(false)


useEffect(() => {
  const getUser = async () => {
    const { data } = await supabase.auth.getUser()
    setUser(data.user)
    if (data.user) fetchBookmarks(data.user.id)
  }

  getUser()

  const { data: authListener } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchBookmarks(session.user.id)
    }
  )

  const channel = supabase
    .channel("realtime-bookmarks")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "bookmarks",
      },
      () => {
        if (user) fetchBookmarks(user.id)
      }
    )
    .subscribe()

  return () => {
    authListener.subscription.unsubscribe()
    supabase.removeChannel(channel)
  }
}, [user])


  const fetchBookmarks = async (userId: string) => {
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    setBookmarks(data || [])
  }

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google" })
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

 const handleAddBookmark = async () => {
  if (!title || !url) {
    alert("Please fill all fields")
    return
  }

  try {
    new URL(url)
  } catch {
    alert("Please enter a valid URL")
    return
  }

  setLoading(true) 

  await supabase.from("bookmarks").insert([
    {
      title,
      url,
      user_id: user.id,
    },
  ])

  setTitle("")
  setUrl("")
  setLoading(false) // 🔥 stop loading
}

  const handleDelete = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id)
    fetchBookmarks(user.id)
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <button
          onClick={handleLogin}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Login with Google
        </button>
      </div>
    )
  }

 return (
  <div className="min-h-screen bg-gray-100 p-6">
    <div className="max-w-2xl mx-auto bg-white shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Smart Bookmark App
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border border-gray-800 font-semibold text-black rounded p-2 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          type="text"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="border border-gray-800 font-semibold text-black rounded p-2 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
         onClick={handleAddBookmark}
         className="bg-blue-500 hover:bg-blue-600 text-white px-4 rounded"
         >
        Add
        </button>

      </div>

      {bookmarks.length === 0 ? (
        <p className="text-gray-500 text-center">
          No bookmarks yet. Add one above 👆
        </p>
      ) : (
        <ul className="space-y-3">
          {bookmarks.map((bm) => (
            <li
              key={bm.id}
              className="flex justify-between items-center bg-gray-50 border rounded p-3"
            >
              <a
                href={bm.url}
                target="_blank"
                className="text-blue-600 hover:underline"
              >
                {bm.title}
              </a>
              <button
                onClick={() => handleDelete(bm.id)}
                className="text-red-500 hover:text-red-700"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
)}
