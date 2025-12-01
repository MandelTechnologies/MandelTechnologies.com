import { createFileRoute } from '@tanstack/react-router'
// import { Mail } from 'lucide-react'

export const Route = createFileRoute('/')({ component: LandingPage })

function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 backdrop-blur-xl bg-background/70 border-b border-border/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-base">MT</span>
            </div>
            <span className="text-xl font-semibold tracking-tight">Mandel Technologies</span>
          </div>
          {/* <a
            href="mailto:contact@mandeltechnologies.com"
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/25"
          >
            Get in Touch
          </a> */}
        </div>
      </nav>

      {/* Hero Section - Coming Soon */}
      <section className="relative flex-1 flex items-center justify-center px-6 pt-20 noise-overlay">
        {/* Background effects */}
        <div className="absolute inset-0 grid-pattern" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-[100px] animate-pulse-glow delay-200" />
        
        <div className="relative max-w-3xl mx-auto text-center">
          <h1 className="opacity-0 animate-fade-in-up text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Something New is
            <br />
            <span className="gradient-text">On the Horizon</span>
          </h1>
          
          <p className="opacity-0 animate-fade-in-up delay-100 text-lg md:text-xl text-muted-foreground max-w-xl mx-auto mb-8 leading-relaxed">
            We're working on something we think you'll like.
          </p>
          
          <div className="opacity-0 animate-fade-in-up delay-200">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/80 border border-border">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm text-muted-foreground">Coming Soon</span>
            </div>
          </div>

          {/* <div className="opacity-0 animate-fade-in-up delay-300">
            <a
              href="mailto:contact@mandeltechnologies.com"
              className="group inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-all hover:shadow-xl hover:shadow-primary/25"
            >
              <Mail className="w-5 h-5" />
              contact@mandeltechnologies.com
            </a>
          </div> */}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">MT</span>
            </div>
            <span className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Mandel Technologies, Inc.
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

/*
 * ============================================================================
 * COMMENTED OUT SECTIONS - Uncomment when ready to expand the site
 * ============================================================================
 */

/*
// Additional imports needed when uncommenting sections below:
// import { ArrowRight, Shield, Zap, Code, Lock, Database, Cpu } from 'lucide-react'

// Navigation links (add inside nav, before "Get in Touch" button):
<div className="hidden md:flex items-center gap-8">
  <a href="#expertise" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
    Expertise
  </a>
  <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
    About
  </a>
  <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
    Contact
  </a>
</div>

// Expertise Section
<section id="expertise" className="relative py-32 px-6">
  <div className="max-w-7xl mx-auto">
    <div className="text-center mb-20">
      <h2 className="text-4xl md:text-5xl font-bold mb-6">
        Core Capabilities
      </h2>
      <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
        We specialize in building robust software for the financial sector, 
        bringing clarity and precision to complex problems.
      </p>
    </div>
    
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[
        {
          icon: <Code className="w-6 h-6" />,
          title: 'Modern Architecture',
          description: 'Building scalable systems using current best practices and technologies tailored for financial applications.',
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: 'Risk Analysis Tools',
          description: 'Developing software that helps identify and assess financial risks through data-driven insights.',
        },
        {
          icon: <Database className="w-6 h-6" />,
          title: 'Data Engineering',
          description: 'Designing efficient data pipelines and storage solutions to handle complex financial datasets.',
        },
        {
          icon: <Lock className="w-6 h-6" />,
          title: 'Security First',
          description: 'Implementing rigorous security standards from the ground up to protect sensitive financial information.',
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: 'Performance Optimization',
          description: 'Enhancing system efficiency to ensure responsive and reliable application performance.',
        },
        {
          icon: <Cpu className="w-6 h-6" />,
          title: 'Custom Development',
          description: 'Tailored software solutions designed to meet specific business requirements and workflow needs.',
        },
      ].map((feature, index) => (
        <div
          key={index}
          className="group p-8 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5"
        >
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            {feature.icon}
          </div>
          <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
          <p className="text-muted-foreground leading-relaxed">
            {feature.description}
          </p>
        </div>
      ))}
    </div>
  </div>
</section>

// About Section
<section id="about" className="py-32 px-6 bg-secondary/30">
  <div className="max-w-7xl mx-auto">
    <div className="grid lg:grid-cols-2 gap-16 items-center">
      <div>
        <h2 className="text-4xl md:text-5xl font-bold mb-6">
          Engineering Excellence
        </h2>
        <p className="text-muted-foreground text-lg leading-relaxed mb-6">
          Mandel Technologies was founded on a simple premise: financial infrastructure 
          should be as reliable as the institutions it serves. We are a team of passionate
          engineers dedicated to solving hard problems in the fintech space.
        </p>
        <p className="text-muted-foreground text-lg leading-relaxed mb-8">
          We obsess over the details—from code quality to system architecture—because 
          in finance, precision isn't optional. It's everything. We are building the 
          tools for tomorrow's economy, today.
        </p>
      </div>
      <div className="relative">
        <div className="aspect-square rounded-3xl bg-gradient-to-br from-secondary via-card to-secondary border border-border overflow-hidden">
          <div className="absolute inset-0 grid-pattern opacity-50" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <div className="w-48 h-48 border border-primary/30 rounded-2xl rotate-45 animate-float" />
              <div className="absolute inset-4 border border-primary/50 rounded-xl rotate-45 animate-float delay-200" />
              <div className="absolute inset-8 border border-primary/70 rounded-lg rotate-45 animate-float delay-400" />
              <div className="absolute inset-12 bg-primary/20 rounded rotate-45 animate-float delay-600" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-2xl shadow-primary/30">
                  <span className="text-primary-foreground font-bold text-3xl">M</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

// CTA Section
<section id="contact" className="py-32 px-6 relative overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />
  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px]" />
  
  <div className="relative max-w-3xl mx-auto text-center">
    <h2 className="text-4xl md:text-5xl font-bold mb-6">
      Ready to Build the Future?
    </h2>
    <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">
      Let's discuss how Mandel Technologies can help you build more resilient 
      and efficient software solutions.
    </p>
    <a
      href="mailto:contact@mandeltechnologies.com"
      className="group inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-all hover:shadow-xl hover:shadow-primary/25"
    >
      <Mail className="w-5 h-5" />
      contact@mandeltechnologies.com
      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
    </a>
  </div>
</section>

// Footer links (add inside footer):
<div className="flex items-center gap-6 text-sm text-muted-foreground">
  <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
  <a href="#" className="hover:text-foreground transition-colors">Terms</a>
  <a href="#" className="hover:text-foreground transition-colors">Security</a>
</div>
*/
