import { signInWithGitHub, signInWithMicrosoft } from "./actions"

function GitHubIcon() {
  return (
    <svg className="mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  )
}

function MicrosoftIcon() {
  return (
    <svg className="mr-2 h-5 w-5" viewBox="0 0 23 23" fill="none">
      <rect x="1" y="1" width="10" height="10" fill="#F25022" />
      <rect x="12" y="1" width="10" height="10" fill="#7FBA00" />
      <rect x="1" y="12" width="10" height="10" fill="#00A4EF" />
      <rect x="12" y="12" width="10" height="10" fill="#FFB900" />
    </svg>
  )
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams
  const error = params.error

  return (
    <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-lg">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">ReleaseManageOS</h1>
        <p className="mt-2 text-sm text-gray-500">
          Sign in to manage your releases
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error === "OAuthAccountNotLinked"
            ? "This email is already associated with another account. Please sign in with the original provider."
            : "An error occurred during sign in. Please try again."}
        </div>
      )}

      {/* Sign-in Buttons */}
      <div className="space-y-3">
        <form action={signInWithGitHub}>
          <button
            type="submit"
            className="flex w-full items-center justify-center rounded-md border border-gray-300 bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            <GitHubIcon />
            Sign in with GitHub
          </button>
        </form>

        <form action={signInWithMicrosoft}>
          <button
            type="submit"
            className="flex w-full items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <MicrosoftIcon />
            Sign in with Microsoft
          </button>
        </form>
      </div>

      {/* Footer */}
      <p className="mt-8 text-center text-xs text-gray-400">
        By signing in, you agree to the platform terms of use.
      </p>
    </div>
  )
}
