
import { useRef, useState } from "react";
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
  UploadCloud,
  Download,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  X,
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
  const fileInputRef = useRef( null );

  const [ file, setFile ] = useState( null );
  const [ isDragging, setIsDragging ] = useState( false );
  const [ status, setStatus ] = useState( "idle" );
  const [ error, setError ] = useState( "" );
  const [ downloadUrl, setDownloadUrl ] = useState( "" );
  const [ downloadName, setDownloadName ] = useState( "formatted-question-paper.docx" );

  const API_URL = import.meta.env.SECRET_API_URL || "http://localhost:5000";

  const validateFile = ( selectedFile ) =>
  {
    if ( !selectedFile ) return false;

    if ( !selectedFile.name.toLowerCase().endsWith( ".docx" ) )
    {
      setError( "Please upload a Word document (.docx) only." );
      setStatus( "error" );
      return false;
    }

    if ( selectedFile.size > 10 * 1024 * 1024 )
    {
      setError( "File size must be less than 10 MB." );
      setStatus( "error" );
      return false;
    }

    if ( selectedFile.size === 0 )
    {
      setError( "This file is empty. Please choose another document." );
      setStatus( "error" );
      return false;
    }

    setError( "" );
    setStatus( "idle" );
    setDownloadUrl( "" );
    setFile( selectedFile );
    return true;
  };

  const handleFileChange = ( event ) =>
  {
    validateFile( event.target.files?.[ 0 ] );
    event.target.value = "";
  };

  const handleDrop = ( event ) =>
  {
    event.preventDefault();
    setIsDragging( false );
    validateFile( event.dataTransfer.files?.[ 0 ] );
  };

  const handleUpload = async () =>
  {
    if ( !file ) return;

    setStatus( "processing" );
    setError( "" );
    setDownloadUrl( "" );

    try
    {
      const formData = new FormData();
      formData.append( "document", file );

      const response = await fetch( `${ API_URL }/api/documents/upload`, {
        method: "POST",
        body: formData,
      } );

      if ( !response.ok )
      {
        let message = "Something went wrong while processing your document.";

        try
        {
          const result = await response.json();
          message = result.message || message;
        } catch
        {
          // Keep the default error message.
        }

        throw new Error( message );
      }

      const blob = await response.blob();

      if ( !blob.size )
      {
        throw new Error( "The generated document is empty. Please try again." );
      }

      const url = URL.createObjectURL( blob );
      setDownloadUrl( url );

      const disposition = response.headers.get( "content-disposition" );
      const filenameMatch = disposition?.match( /filename="?([^"]+)"?/i );

      setDownloadName(
        filenameMatch?.[ 1 ] || "formatted-question-paper.docx"
      );

      setStatus( "success" );
    } catch ( err )
    {
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to Junnu's server. Please make sure the backend is running."
          : err.message
      );
      setStatus( "error" );
    }
  };

  const resetUpload = () =>
  {
    if ( downloadUrl )
    {
      URL.revokeObjectURL( downloadUrl );
    }

    setFile( null );
    setDownloadUrl( "" );
    setError( "" );
    setStatus( "idle" );
  };

  const handleDownload = () =>
  {
    if ( !downloadUrl ) return;

    const link = document.createElement( "a" );
    link.href = downloadUrl;
    link.download = downloadName;
    document.body.appendChild( link );
    link.click();
    link.remove();
  };

  return (
    <div className="page">
      <div className="page-intro">
        <p className="eyebrow">LET'S GET STARTED</p>
        <h1>Create your <span>question paper.</span></h1>
        <p>Upload your document and let Junnu take care of the formatting.</p>
      </div>

      <div className="upload-card">
        { status === "idle" && (
          <>
            <div className="upload-icon">
              <UploadCloud size={ 30 } />
            </div>

            <h2>Upload your Word document</h2>
            <p>
              Select an existing question paper and Junnu will
              automatically organize and format its contents.
            </p>

            <div
              className={ `drop-zone ${ isDragging ? "dragging" : "" }` }
              onDragOver={ ( event ) =>
              {
                event.preventDefault();
                setIsDragging( true );
              } }
              onDragLeave={ () => setIsDragging( false ) }
              onDrop={ handleDrop }
              onClick={ () => fileInputRef.current?.click() }
              role="button"
              tabIndex={ 0 }
              onKeyDown={ ( event ) =>
              {
                if ( event.key === "Enter" || event.key === " " )
                {
                  event.preventDefault();
                  fileInputRef.current?.click();
                }
              } }
            >
              <div className="drop-icon">
                <FilePlus2 size={ 25 } />
              </div>
              <h3>Drag and drop your file here</h3>
              <span>or click to browse your device</span>
              <button
                className="browse-button"
                type="button"
                onClick={ ( event ) =>
                {
                  event.stopPropagation();
                  fileInputRef.current?.click();
                } }
              >
                Browse files
              </button>
            </div>

            <input
              ref={ fileInputRef }
              type="file"
              accept=".docx"
              hidden
              onChange={ handleFileChange }
            />

            <div className="upload-guidelines">
              <span><CheckCircle2 size={ 14 } /> DOCX format only</span>
              <span><CheckCircle2 size={ 14 } /> Maximum 10 MB</span>
            </div>
          </>
        ) }

        { file && status === "idle" && (
          <div className="selected-file">
            <div className="selected-file-info">
              <div className="file-icon">
                <FileText size={ 23 } />
              </div>
              <div className="file-details">
                <strong>{ file.name }</strong>
                <span>{ ( file.size / ( 1024 * 1024 ) ).toFixed( 2 ) } MB</span>
              </div>
              <button
                className="remove-file"
                onClick={ resetUpload }
                aria-label="Remove selected file"
              >
                <X size={ 18 } />
              </button>
            </div>

            <button className="primary-button upload-action" onClick={ handleUpload }>
              Format my document
              <ArrowRight size={ 18 } />
            </button>
          </div>
        ) }

        { status === "processing" && (
          <div className="result-state">
            <div className="processing-animation">
              <LoaderCircle size={ 39 } />
            </div>
            <h2>Junnu is working its magic!</h2>
            <p>
              We're understanding your questions and preparing
              your formatted Word document.
            </p>

            <div className="processing-file">
              <FileText size={ 20 } />
              <span>{ file?.name }</span>
            </div>

            <div className="processing-steps">
              <div><CheckCircle2 size={ 17 } /> Document uploaded</div>
              <div><LoaderCircle size={ 17 } /> Analyzing and formatting</div>
              <div><span className="step-circle" /> Preparing download</div>
            </div>
            <span className="please-wait">Please keep this page open.</span>
          </div>
        ) }

        { status === "success" && (
          <div className="result-state">
            <div className="success-icon">
              <CheckCircle2 size={ 38 } />
            </div>
            <h2>Your question paper is ready!</h2>
            <p>
              Junnu has successfully formatted your document.
              Your new Word file is ready to download.
            </p>

            <div className="processing-file">
              <FileText size={ 20 } />
              <span>{ downloadName }</span>
              <CheckCircle2 className="file-success" size={ 18 } />
            </div>

            <button className="primary-button upload-action" onClick={ handleDownload }>
              <Download size={ 18 } />
              Download Word document
            </button>

            <button className="secondary-button" onClick={ resetUpload }>
              <RotateCcw size={ 16 } />
              Format another document
            </button>
          </div>
        ) }

        { status === "error" && (
          <div className="result-state">
            <div className="error-icon">
              <AlertCircle size={ 38 } />
            </div>
            <h2>Oops! Something went wrong.</h2>
            <p>{ error }</p>

            <button
              className="primary-button upload-action"
              onClick={ () =>
              {
                setError( "" );
                setStatus( "idle" );
              } }
            >
              <RotateCcw size={ 17 } />
              Try again
            </button>

            <button className="secondary-button" onClick={ resetUpload }>
              Choose another document
            </button>
          </div>
        ) }
      </div>

      <p className="upload-note">
        <ShieldCheck size={ 15 } />
        Your document is processed securely and is not displayed publicly.
      </p>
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
