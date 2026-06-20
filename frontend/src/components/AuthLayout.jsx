const AuthLayout = ({ title, subtitle, children }) => (
  <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#ccfbf1,transparent_30%),linear-gradient(135deg,#f8fafc,#eef2ff)] px-4 py-8 text-ink">
    <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 md:grid-cols-[1.1fr_0.9fr]">
      <div className="hidden md:block">
        <div className="mb-6 inline-flex rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-brand shadow-sm">
          PulseChat
        </div>
        <h1 className="max-w-xl text-5xl font-bold leading-tight tracking-normal">
          Real-time conversations with calm, focused design.
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
          Secure JWT auth, live presence, typing states, and durable MongoDB history in a resume-ready full-stack app.
        </p>
      </div>

      <div className="rounded-2xl border border-white/70 bg-white/85 p-6 shadow-soft backdrop-blur md:p-8">
        <h2 className="text-3xl font-bold">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  </main>
);

export default AuthLayout;
