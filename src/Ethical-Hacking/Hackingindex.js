import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import SQLINJECTION from './SQLINJECTION';
import HackingHome from './HackingHome';
import SSRFEXPLOITATION from './SSRFEXPLOITATION';
import BROWSERREALTIMECAPTURING from './BROWSERREALTIMECAPTURING';
import SSRFSCANNING from './SSRFSCANNING.js';
import CACHEDPOISONING from './CACHEDPOISONING.js';
import REALCAPTURING from './REALCAPTURING.js';
import NeweggExploit from './REAL.js';
import Memory from './Memory.js';
import SQLScanner from './SQLScanner.js';
export default function HackingIndex() {
  return (
    <div className="container-fluid px-0">
      {/* Sticky Header */}
      <header className="bg-dark text-white text-center py-3 fst-italic position-sticky top-0 shadow-sm z-3">
        <h2 style={{ textShadow: "6px 6px 10px blue" }}>🛡️ TINCATY TOOL</h2>
      </header>

      <BrowserRouter>
        {/* Navigation Bar */}
        <nav className="d-flex justify-content-center align-items-center flex-wrap py-2 bg-light border-bottom sticky-top shadow-sm">
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/">HOME</Link>
          </div>
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/sql">SQL SCANNING</Link>
          </div>
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/ssrf">SSRF EXPLOITATION</Link>
          </div>
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/browser"> POST CAPTURE</Link>
          </div>
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/scanning">SSRF SCANNING</Link>
          </div>
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/cached">CACHED POISONING</Link>
          </div>
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/real">ADVANCED CAPTURE</Link>
          </div>
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/new">OVERALL</Link>
          </div>
          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/memory">MEMORYSCANNER</Link>
          </div>

          <div className="m-2">
            <Link className="btn btn-outline-primary w-100" to="/get">SQLINJECTIONWITHGET</Link>
          </div>
      
          {/* Add more tool links here if needed */}
        </nav>

        {/* Main Content */}
        <section className="row justify-content-center m-0">
          <main className="col-12 col-md-10 col-lg-8 p-3">
            <Routes>
              <Route path="/" element={<HackingHome />} />
              <Route path="/sql" element={<SQLINJECTION />} />
              <Route path="/ssrf" element={<SSRFEXPLOITATION/>} />
              <Route path="/browser"  element={<BROWSERREALTIMECAPTURING/>}/>
              <Route path="/scanning"  element={ <SSRFSCANNING/>}/>
              <Route path="/cached"  element={ <CACHEDPOISONING/>}/>
              <Route path="/real"  element={ <REALCAPTURING/>}/>
              <Route path="/memory"  element={ <Memory/>}/>
              <Route path="/new"  element={ <NeweggExploit/>}/>
               <Route path="/get"  element={ <SQLScanner/>}/>
            
            </Routes>
          </main>
        </section>
      </BrowserRouter>
    </div>
  );
}
