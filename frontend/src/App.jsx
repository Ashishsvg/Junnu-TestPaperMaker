
import { useState } from "react";
import
{
  Home,
  FilePlus2,
  Info,
  Sparkles,
  FileText,
  ArrowRight,
  ShieldCheck,
  Zap,
  Menu,
} from "lucide-react";

const navigation = [
  { id: "home", label: "Home", icon: Home },
  { id: "create", label: "Create", icon: FilePlus2 },
  { id: "about", label: "About", icon: Info },
];

function App ()
{
  const [ activePage, setActivePage ] = useState( "home" );

  return (
    <div className="app-container">
      {/* Desktop Sidebar */ }
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={ 23 } />
          </div>
          <span>junnu<span className="brand-dot">.</span></span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav className="sidebar-nav">
          { navigation.map( ( item ) =>
          {
            const Icon = item.icon;

            return (
              <button
                key={ item.id }
                onClick={ () => setActivePage( item.id ) }
                className={ `nav-item ${ activePage === item.id ? "active" : ""
                  }` }
              >
                <Icon size={ 19 } />
                <span>{ item.label }</span>
              </button>
            );
          } ) }
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Sparkles size={ 19 } />
            <p>Your papers, beautifully organized.</p>
          </div>
          <p className="sidebar-version">Junnu · Version 1.0</p>
        </div>
      </aside>

      {/* Main Content */ }
      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <div className="brand-icon">
              <Sparkles size={ 20 } />
            </div>
            <span>junnu<span className="brand-dot">.</span></span>
          </div>

          <div className="topbar-label">
            <span className="status-dot"></span>
            Your document workspace
          </div>

          <div className="topbar-badge">
            <Sparkles size={ 15 } />
            Made for teachers
          </div>
        </header>

        <div className="page-content">
          { activePage === "home" && <HomePage onCreate={ () => setActivePage( "create" ) } /> }
          { activePage === "create" && <CreatePage /> }
          { activePage === "about" && <AboutPage /> }
        </div>
      </main>

      {/* Mobile Bottom Navigation */ }
      <nav className="mobile-nav">
        { navigation.map( ( item ) =>
        {
          const Icon = item.icon;

          return (
            <button
              key={ item.id }
              onClick={ () => setActivePage( item.id ) }
              className={ `mobile-nav-item ${ activePage === item.id ? "active" : ""
                }` }
            >
              <Icon size={ 21 } />
              <span>{ item.label }</span>
            </button>
          );
        } ) }
      </nav>
    </div>
  );
}

function HomePage ( { onCreate } )
{
  return (
    <div className="page">
      <div className="welcome-section">
        <div>
          <p className="eyebrow">YOUR TEACHING WORKSPACE</p>
          <h1>Good things start<br />with a <span>great paper.</span></h1>
          <p className="welcome-description">
            Turn ordinary documents into beautifully formatted question papers,
            without the formatting headache.
          </p>
          <button className="primary-button" onClick={ onCreate }>
            Create a question paper
            <ArrowRight size={ 18 } />
          </button>
        </div>

        <div className="hero-illustration">
          <div className="illustration-glow"></div>
          <div className="paper-card">
            <div className="paper-top">
              <div className="paper-logo"><Sparkles size={ 15 } /></div>
              <span>QUESTION PAPER</span>
            </div>
            <div className="paper-line long"></div>
            <div className="paper-line medium"></div>
            <div className="paper-divider"></div>
            <div className="paper-question">
              <span>Q.1</span>
              <div>
                <div className="paper-line long"></div>
                <div className="paper-line short"></div>
              </div>
            </div>
            <div className="paper-question">
              <span>Q.2</span>
              <div>
                <div className="paper-line medium"></div>
                <div className="paper-line short"></div>
              </div>
            </div>
            <div className="paper-stamp"><Sparkles size={ 19 } /></div>
          </div>
        </div>
      </div>

      <section className="features-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SIMPLE. SMART. EFFICIENT.</p>
            <h2>Less formatting. More teaching.</h2>
          </div>
        </div>

        <div className="feature-grid">
          <FeatureCard
            icon={ <Zap size={ 21 } /> }
            title="Smart analysis"
            description="Junnu understands your questions and organizes them automatically."
          />
          <FeatureCard
            icon={ <FileText size={ 21 } /> }
            title="Beautiful formatting"
            description="Get a clean, professionally formatted Word document."
          />
          <FeatureCard
            icon={ <ShieldCheck size={ 21 } /> }
            title="Easy workflow"
            description="Upload your document, let Junnu do the work, and download."
          />
        </div>
      </section>

      <footer className="page-footer">
        Made with care for teachers <span>♥</span>
      </footer>
    </div>
  );
}

function CreatePage ()
{
  return (
    <div className="page">
      <div className="page-intro">
        <p className="eyebrow">LET'S GET STARTED</p>
        <h1>Create your <span>question paper.</span></h1>
        <p>Upload your document and let Junnu take care of the formatting.</p>
      </div>

      <div className="upload-card">
        <div className="upload-icon">
          <FilePlus2 size={ 30 } />
        </div>
        <h2>Your next question paper starts here.</h2>
        <p>
          Upload an existing Word document. Junnu will analyze its contents
          and generate a neatly formatted question paper.
        </p>
        <div className="upload-placeholder">
          <FileText size={ 23 } />
          <span>Document upload will be available here</span>
        </div>
        <span className="supported-format">SUPPORTED FORMAT · DOCX</span>
      </div>
    </div>
  );
}

function AboutPage ()
{
  return (
    <div className="page">
      <div className="page-intro">
        <p className="eyebrow">A LITTLE ABOUT US</p>
        <h1>Meet <span>Junnu.</span></h1>
        <p>A smarter, simpler way to prepare question papers.</p>
      </div>

      <div className="about-card">
        <div className="about-icon"><Sparkles size={ 28 } /></div>
        <h2>Created to make teachers' lives easier.</h2>
        <p>
          Formatting a question paper shouldn't take more time than preparing
          one. Junnu uses intelligent document analysis to understand your
          content and transform it into a clean, structured Word document.
        </p>
        <div className="about-steps">
          <div><span>01</span><p>Upload your document</p></div>
          <div><span>02</span><p>Junnu analyzes the content</p></div>
          <div><span>03</span><p>Download your formatted paper</p></div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard ( { icon, title, description } )
{
  return (
    <div className="feature-card">
      <div className="feature-icon">{ icon }</div>
      <h3>{ title }</h3>
      <p>{ description }</p>
    </div>
  );
}

export default App;
