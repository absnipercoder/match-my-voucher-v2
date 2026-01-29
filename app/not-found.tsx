import Link from "next/link"
import Image from "next/image"
import { Home, Search, FileQuestion } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function NotFound() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50 p-6 md:p-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          <div className="flex justify-center mb-2">
            <Link href="/">
              <Image
                src="/logo-full.png"
                alt="MatchMyVoucher Logo"
                width={200}
                height={60}
                className="h-12 w-auto"
              />
            </Link>
          </div>
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-4">
                <div className="rounded-full bg-slate-100 p-4 ring-4 ring-slate-50">
                  <FileQuestion className="h-10 w-10 text-slate-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-[#0F2537]">Page Not Found</CardTitle>
              <p className="text-sm text-slate-600 mt-2">
                Oops! The page you're looking for doesn't exist.
              </p>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              {/* 404 graphic */}
              <div className="rounded-xl bg-gradient-to-r from-slate-50 to-blue-50 border border-slate-100 p-6">
                <p className="text-6xl font-bold text-slate-300">404</p>
              </div>

              {/* Help text */}
              <div className="bg-slate-50 rounded-lg p-4 text-left">
                <p className="text-xs font-medium text-slate-700 mb-2">What you can do:</p>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• Check the URL for typos</li>
                  <li>• Go back to the home page</li>
                  <li>• Use the search to find what you need</li>
                </ul>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F2537] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1a4a6b] transition-colors w-full"
                >
                  <Home className="h-4 w-4" />
                  Back to Home
                </Link>
                <Link
                  href="/directory"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0F2537] bg-white px-6 py-2.5 text-sm font-semibold text-[#0F2537] hover:bg-slate-50 transition-colors w-full"
                >
                  <Search className="h-4 w-4" />
                  Browse Directory
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
