import { signInWithGitHub, signInWithMicrosoft } from "./actions"

function GitHubIcon() {
  return (
    <svg className="mr-2.5 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  )
}

function MicrosoftIcon() {
  return (
    <svg className="mr-2.5 h-5 w-5" viewBox="0 0 23 23" fill="none">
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
    <div className="flex min-h-screen">
      {/* Left panel - Brand */}
      <div className="hidden lg:flex lg:w-1/2 lg:flex-col lg:justify-between bg-slate-900 p-12">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-white">
                <path d="M4.606 12.97a.75.75 0 01-.134 1.051 2.494 2.494 0 00-.93 2.437 2.494 2.494 0 002.437-.93.75.75 0 111.186.918 3.995 3.995 0 01-4.482 1.332.75.75 0 01-.461-.461 3.994 3.994 0 011.332-4.482.75.75 0 011.052.134z" />
                <path d="M15.406 2.306a3.004 3.004 0 00-3.18.738l-6.642 6.642a5 5 0 00-1.264 2.058l-.473 1.42a.75.75 0 00.917.917l1.42-.473a5 5 0 002.058-1.264l6.642-6.642a3.004 3.004 0 00.738-3.18 2.993 2.993 0 00-1.216-1.216z" />
              </svg>
            </div>
            <span className="text-xl font-semibold text-white tracking-tight">
              ReleaseManageOS
            </span>
          </div>

          {/* Hero text */}
          <div className="mt-20">
            <h1 className="text-4xl font-bold leading-tight text-white">
              Full-lifecycle<br />release management
            </h1>
            <p className="mt-4 max-w-md text-lg text-slate-400">
              Ship with confidence. Track releases from planning to production with a platform built for modern engineering teams.
            </p>
          </div>

          {/* Feature highlights */}
          <div className="mt-12 space-y-4">
            {[
              "Real-time release tracking across all teams",
              "AI-powered agents for automated workflows",
              "Approval gates with full audit trail",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-indigo-400">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-slate-300">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-600">
          &copy; {new Date().getFullYear()} Mano Security. All rights reserved.
        </p>
      </div>

      {/* Right panel - Login form */}
      <div className="flex w-full items-center justify-center bg-slate-50 px-6 lg:w-1/2">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-white">
                <path d="M4.606 12.97a.75.75 0 01-.134 1.051 2.494 2.494 0 00-.93 2.437 2.494 2.494 0 002.437-.93.75.75 0 111.186.918 3.995 3.995 0 01-4.482 1.332.75.75 0 01-.461-.461 3.994 3.994 0 011.332-4.482.75.75 0 011.052.134z" />
                <path d="M15.406 2.306a3.004 3.004 0 00-3.18.738l-6.642 6.642a5 5 0 00-1.264 2.058l-.473 1.42a.75.75 0 00.917.917l1.42-.473a5 5 0 002.058-1.264l6.642-6.642a3.004 3.004 0 00.738-3.18 2.993 2.993 0 00-1.216-1.216z" />
              </svg>
            </div>
            <span className="text-base font-semibold text-slate-900">ReleaseManageOS</span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-slate-900">
              Sign in to your account
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Choose your identity provider to continue
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
              <div className="flex items-start gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-5 w-5 text-rose-500">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-rose-700">
                  {error === "OAuthAccountNotLinked"
                    ? "This email is already associated with another account. Please sign in with the original provider."
                    : "An error occurred during sign in. Please try again."}
                </p>
              </div>
            </div>
          )}

          {/* Sign-in Buttons */}
          <div className="space-y-3">
            <form action={signInWithGitHub}>
              <button
                type="submit"
                className="flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
              >
                <GitHubIcon />
                Continue with GitHub
              </button>
            </form>

            <form action={signInWithMicrosoft}>
              <button
                type="submit"
                className="flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <MicrosoftIcon />
                Continue with Microsoft
              </button>
            </form>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-slate-400">
            By signing in, you agree to the platform terms of use.
          </p>
        </div>
      </div>
    </div>
  )
}
