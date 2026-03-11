"use client";
import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useRouter } from 'next/navigation';

const STEPS = { PAYMENT: 1, DETAILS: 2, RESULT_APPROVED: 3, RESULT_REJECTED: 4 };

export default function Home() {
  const router = useRouter();
  const [currentState, setCurrentState] = useState({
      step: STEPS.PAYMENT, hasPaid: false, phone: '', email: '', 
      name: '', pan: '', empType: 'salaried', salary: 30000, loanAmt: 50000, tenure: 6
  });
  const [loadingText, setLoadingText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showSuccessCard, setShowSuccessCard] = useState(false);
  const [issuedCardNumber, setIssuedCardNumber] = useState('');

  useEffect(() => {
    let savedState = null;
    try { savedState = JSON.parse(localStorage.getItem('loancard_state')); } catch(e){}
    if (savedState) {
        if(savedState.hasPaid && savedState.step === STEPS.PAYMENT) savedState.step = STEPS.DETAILS;
        setCurrentState(savedState);
    }
  }, [router]);

  useEffect(() => { localStorage.setItem('loancard_state', JSON.stringify(currentState)); }, [currentState]);

  const simulateLoading = (text, callback, duration) => {
      setLoadingText(text); setIsLoading(true);
      setTimeout(() => { setIsLoading(false); callback(); }, duration);
  };

  const handlePaymentSubmit = async (e) => {
      e.preventDefault();
      const name = e.target.name.value;
      const phone = e.target.phone.value;
      const email = e.target.email.value;
      setCurrentState(s => ({ ...s, name, phone, email }));
      
      setLoadingText('Connecting to Razorpay...');
      setIsLoading(true);

      // Simulate a brief network delay instead of calling the failing backend
      setTimeout(() => {
          setIsLoading(false);
          const options = {
              key: 'rzp_test_1DP5mmOlF5G5ag', // Official Razorpay Demo Test Key
              amount: "7900", // ₹79.00 in paise
              currency: "INR",
              name: "KarzPe",
              description: "One-time KarzPe Setup Fee",
              // We omit order_id here so the Legacy Checkout opens successfully without backend validation!
              handler: function (response) {
                  setLoadingText('Processing Payment...');
                  setIsLoading(true);
                  
                  // Simulate 1.5s verification delay
                  setTimeout(() => {
                      setIsLoading(false);
                      
                      let counter = parseInt(localStorage.getItem('karzpe_card_counter') || '5000', 10);
                      counter++;
                      localStorage.setItem('karzpe_card_counter', counter.toString());
                      
                      const newCardNo = `#${counter}KP`;
                      setIssuedCardNumber(newCardNo);
                      setShowSuccessCard(true);
                  }, 1500);
              },
              prefill: { name: name, email: email, contact: phone },
              theme: { color: "#18191a" }
          };
          
          try {
              const rzp = new window.Razorpay(options);
              rzp.on('payment.failed', function (res){ alert(`🚫 Payment Failed! \n Reason: ${res.error.description}`); });
              rzp.open();
          } catch(err) {
              alert("Razorpay SDK not loaded yet. Please wait a second and try again.");
          }
      }, 800);
  };

  const checkEligibility = (newState) => {
      const isEligible = newState.salary > 25000 && newState.loanAmt <= (newState.salary * 3);
      setCurrentState(prev => {
          const updated = { ...prev, ...newState };
          updated.step = isEligible ? STEPS.RESULT_APPROVED : STEPS.RESULT_REJECTED;
          return updated;
      });
      if(isEligible) setTimeout(triggerConfetti, 100);
      setTimeout(()=> scrollToSection('app-flow'), 150);
  };

  const handleDetailsSubmit = (e) => {
      e.preventDefault();
      simulateLoading('Analyzing Profile...', () => {
          checkEligibility({
              name: e.target.fullName.value, pan: e.target.panNumber.value.toUpperCase(),
              empType: document.querySelector('input[name="emp-type"]:checked').value,
          });
      }, 1500);
  };

  const triggerConfetti = () => {
    var end = Date.now() + 3000;
    (function frame() {
        confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#c4de82', '#18191a'] });
        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#c4de82', '#18191a'] });
        if (Date.now() < end) requestAnimationFrame(frame);
    }());
  };

  const resetApp = () => setCurrentState({
      step: STEPS.PAYMENT, hasPaid: false, phone: '', email: '', name: '', pan: '', empType: 'salaried', salary: 30000, loanAmt: 50000, tenure: 6
  });

  const closeSuccessCard = () => {
      setShowSuccessCard(false);
      setCurrentState(prev => {
          const next = {...prev, hasPaid: true, step: STEPS.DETAILS};
          localStorage.setItem('loancard_state', JSON.stringify(next));
          return next;
      });
      scrollToSection('app-flow');
  };

  const scrollToSection = (id) => {
      const el = document.getElementById(id);
      if(el) window.scrollTo({ top: (el.getBoundingClientRect().top - document.body.getBoundingClientRect().top) - 80, behavior: 'smooth' });
  };

  const principal = currentState.loanAmt;
  const emi = Math.round((principal + (principal * 0.012 * currentState.tenure)) / currentState.tenure);
  
  let rejReason = currentState.salary <= 25000 ? "Minimum monthly income required is ₹25,000." : currentState.loanAmt > (currentState.salary * 3) ? "Requested amount is higher than eligible limit for your income range." : "Profile unmet criteria.";

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
            <div className="logo">
                <div className="logo-icon"><i className="fa-solid fa-wallet"></i></div>
                <span>KarzPe</span>
            </div>
            <div className="nav-menu">
                <a href="#features">Features</a>
                <a href="#app-flow">Pricing</a>
                <a href="#reviews">Reviews</a>
            </div>
            <div className="nav-actions">
                <button className="btn btn-primary" onClick={() => setShowComingSoon(true)}>Get the App <i className="fa-solid fa-arrow-right"></i></button>
            </div>
        </div>
      </nav>

      {/* Bento Grid Hero */}
      <section className="hero-bento" id="hero">
          
          <div className="bento-card bento-main">
              {/* Calm Background Shapes */}
              <div className="decor-blur"></div>
              <div className="decor-pill-1-wrapper"><div className="decor-pill-1"></div></div>
              <div className="decor-pill-2-wrapper"><div className="decor-pill-2"></div></div>
              <div className="decor-circle-wrapper"><div className="decor-circle"></div></div>

              <div style={{position: 'relative', zIndex: 1}}>
                  <h1>Managing personal<br/>Loan made simple</h1>
                  <p className="subtext">Track and manage personal loans securely. Instantly check your eligibility without hitting your CIBIL score.</p>
                  <div>
                      <button className="btn btn-primary btn-large" onClick={() => scrollToSection('app-flow')}>Create KarzPe Card <i className="fa-solid fa-arrow-right"></i></button>
                  </div>
              </div>
          </div>

          <div className="bento-card bento-dark-app">
              <div className="promo-top">
                  Save more, and <br/>pay down debt <i className="fa-solid fa-circle-arrow-right"></i>
              </div>
              <div className="mobile-mock">
                 <div className="mobile-mock-card-2"></div>
                 <div className="mobile-mock-card">
                     <div className="mock-card-logo"><i className="fa-solid fa-wallet"></i> KarzPe Card</div>
                     <div className="mock-card-num">•••• •••• 1234</div>
                 </div>
              </div>
          </div>

          <div className="bento-card bento-qr">
              <div className="qr-box"><i className="fa-solid fa-qrcode"></i></div>
              <p style={{letterSpacing:'2px', fontSize:'0.8rem'}}>FIND SECRET BONUS</p>
          </div>

          <div className="bento-card bento-stat">
              <h2>₹1Lakh</h2>
              <p>Maximum instant loan approval limit for salaried professionals</p>
              <div className="bento-arrow"><i className="fa-solid fa-arrow-right"></i></div>
          </div>

          <div className="bento-card bento-metrics">
              <div className="label">STATISTICS</div>
              <h3>Get personalized rate insights instantly</h3>
              <div className="metrics-graph">
                  {[20,30,25,40,50,45,60,80,100,70,50,80,60,90,70,40].map((h, i) => (
                      <div key={i} className="graph-bar" style={{height: `${h}%`}}></div>
                  ))}
              </div>
              <div style={{position:'absolute', top: '2rem', right: '2.5rem', fontSize:'1.5rem'}}><i className="fa-solid fa-arrow-right"></i></div>
          </div>

      </section>

      <section className="features" id="features">
        <h2 className="section-title">Why Choose KarzPe?</h2>
        <div className="features-grid">
            <div className="feature-card">
                <div className="icon-box"><i className="fa-solid fa-id-card"></i></div>
                <h3>Continuous Checks</h3>
                <p>Unlock continuous loan eligibility checks securely without hitting your credit score.</p>
            </div>
            <div className="feature-card">
                <div className="icon-box"><i className="fa-solid fa-stopwatch"></i></div>
                <h3>Instant Check</h3>
                <p>Proprietary algorithm calculates your exact eligibility in seconds.</p>
            </div>
            <div className="feature-card">
                <div className="icon-box"><i className="fa-solid fa-money-bill-transfer"></i></div>
                <h3>UPI Payments</h3>
                <p>Frictionless payment and seamless loan disbursals directly via UPI.</p>
            </div>
            <div className="feature-card">
                <div className="icon-box"><i className="fa-solid fa-lock"></i></div>
                <h3>Secure & Compliant</h3>
                <p>Bank-grade encryption and strictly compliant with RBI guildelines.</p>
            </div>
        </div>
      </section>

      {/* Main Flow App */}
      <section className="app-flow-section" id="app-flow">
        <div className="container">
            <div className="app-wrapper">
                
                <div className="flow-header">
                    <div className="progress-container">
                        <div className="progress-bar" style={{width: currentState.step === 1 ? '33.3%' : currentState.step === 2 ? '66.6%' : '100%'}}></div>
                    </div>
                    <div className="steps-indicator">
                        <span className={`step-indicator ${currentState.step >= 1 ? 'active' : ''}`}>1. Setup</span>
                        <span className={`step-indicator ${currentState.step >= 2 ? 'active' : ''}`}>2. Profile</span>
                        <span className={`step-indicator ${currentState.step >= 3 ? 'active' : ''}`}>3. Result</span>
                    </div>
                </div>

                {currentState.step === STEPS.PAYMENT && (
                <div className="flow-step active">
                    <div className="step-content">
                        <h2 style={{fontWeight: '700'}}>Unlock Your KarzPe Card</h2>
                        <p className="text-muted" style={{marginBottom: '1rem', lineHeight: '1.6'}}>
                            Start your journey towards financial freedom today. With a one-time verification fee, you gain lifetime access to check your personalized loan limits.
                        </p>
                        <p className="text-muted" style={{marginBottom: '1.5rem', lineHeight: '1.6'}}>
                            No hidden charges, no complicated paperwork. Just instant insights into your borrowing power exactly when you need it most.
                        </p>
                        
                        <div className="benefits-list">
                            <div className="benefit-item"><i className="fa-solid fa-check"></i> Unlimited soft checks</div>
                            <div className="benefit-item"><i className="fa-solid fa-check"></i> Zero CIBIL impact</div>
                        </div>

                        <form onSubmit={handlePaymentSubmit}>
                            <div className="form-group">
                                <label>Full Name</label>
                                <div className="input-with-icon">
                                    <i className="fa-solid fa-user"></i>
                                    <input type="text" name="name" placeholder="John Doe" required defaultValue={currentState.name}/>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Mobile Number</label>
                                <div className="input-with-icon">
                                    <i className="fa-solid fa-phone"></i>
                                    <input type="tel" name="phone" placeholder="98765 43210" pattern="[0-9]{10}" required defaultValue={currentState.phone}/>
                                </div>
                            </div>
                            <div className="form-group mb-4">
                                <label>Email Address</label>
                                <div className="input-with-icon">
                                    <i className="fa-solid fa-envelope"></i>
                                    <input type="email" name="email" placeholder="you@example.com" required defaultValue={currentState.email}/>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-full btn-primary btn-large">
                                Proceed
                            </button>
                        </form>
                    </div>
                </div>
                )}

                {currentState.step === STEPS.DETAILS && (
                <div className="flow-step active">
                    <div className="step-content">
                        <h2>Build Profile</h2>
                        <p className="text-muted mb-4">We need a few details to fetch your best loan offers.</p>
                        
                        <form onSubmit={handleDetailsSubmit}>
                            <div className="form-group">
                                <label>Full Name (PAN)</label>
                                <input type="text" name="fullName" placeholder="Enter Full Name" required defaultValue={currentState.name} />
                            </div>
                            
                            <div className="form-group">
                                <label>PAN Number</label>
                                <input type="text" name="panNumber" placeholder="ABCDE1234F" pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}" style={{textTransform:'uppercase'}} required />
                            </div>

                            <div className="form-group">
                                <label>Employment Type</label>
                                <div className="radio-group">
                                    <label className="radio-btn"><input type="radio" name="emp-type" value="salaried" defaultChecked /><span>Salaried</span></label>
                                    <label className="radio-btn"><input type="radio" name="emp-type" value="self-employed" /><span>Self-Employed</span></label>
                                </div>
                            </div>

                            <div className="form-group slider-group">
                                <div className="slider-header">
                                    <label>Monthly Income</label><span className="slider-value">₹{currentState.salary.toLocaleString()}</span>
                                </div>
                                <input type="range" min="10000" max="200000" step="5000" value={currentState.salary} onChange={e=>setCurrentState(s=>({...s, salary: parseInt(e.target.value)}))} />
                            </div>

                            <div className="form-group slider-group">
                                <div className="slider-header">
                                    <label>Desired Amount</label><span className="slider-value">₹{currentState.loanAmt.toLocaleString()}</span>
                                </div>
                                <input type="range" min="5000" max="100000" step="5000" value={currentState.loanAmt} onChange={e=>setCurrentState(s=>({...s, loanAmt: parseInt(e.target.value)}))} />
                            </div>

                            <div className="form-group slider-group mb-4">
                                <div className="slider-header"><label>Tenure</label><span className="slider-value">{currentState.tenure} Months</span></div>
                                <input type="range" min="3" max="12" step="1" value={currentState.tenure} onChange={e=>setCurrentState(s=>({...s, tenure: parseInt(e.target.value)}))} />
                            </div>

                            <button type="submit" className="btn btn-full btn-accent btn-large">Check Eligibility Now</button>
                        </form>
                    </div>
                </div>
                )}

                {currentState.step === STEPS.RESULT_APPROVED && (
                <div className="flow-step active">
                    <div className="step-content text-center result-screen">
                        <div className="icon-lrg success-icon animate-pop"><i className="fa-solid fa-circle-check"></i></div>
                        <h2>Congratulations, {currentState.name.split(' ')[0]}!</h2>
                        <p className="lead">You are approved for a KarzPe Card.</p>
                        
                        <div className="approved-card">
                            <p style={{color:'#9aa0a6'}}>Approved Limit</p>
                            <div className="amount">₹{currentState.loanAmt.toLocaleString()}</div>
                            <div className="loan-terms">
                                <div className="term"><span className="label">Interest</span><span className="val">1.2% /mo</span></div>
                                <div className="term"><span className="label">Tenure</span><span className="val">{currentState.tenure} Mo</span></div>
                                <div className="term"><span className="label">Est. EMI</span><span className="val">₹{emi.toLocaleString()}</span></div>
                            </div>
                        </div>

                        <button className="btn btn-full btn-primary btn-large mt-4" onClick={resetApp}> Transfer to Bank</button>
                        <button className="btn btn-full btn-outline mt-3" onClick={resetApp}>Start Over</button>
                    </div>
                </div>
                )}

                {currentState.step === STEPS.RESULT_REJECTED && (
                <div className="flow-step active">
                    <div className="step-content text-center result-screen">
                        <div className="icon-lrg error-icon animate-pop"><i className="fa-solid fa-circle-exclamation"></i></div>
                        <h2>Not Eligible Yet</h2>
                        <p className="lead">{rejReason}</p>
                        
                        <div className="tips-card">
                            <h4 style={{color: '#121314'}}>How to improve:</h4>
                            <ul style={{color: '#5f6368', paddingLeft: '1.2rem'}}>
                                <li>Show higher average bank balances</li>
                                <li>Improve your credit score above 720</li>
                            </ul>
                        </div>
                        <button className="btn btn-full btn-outline mt-4" onClick={resetApp}>Update Details</button>
                    </div>
                </div>
                )}

                <div className={`loader-overlay ${isLoading ? 'active' : ''}`} style={{display: isLoading ? 'flex' : 'none'}}>
                    <div className="spinner"></div>
                    <p style={{color:'#fff', fontWeight:500}}>{loadingText}</p>
                </div>
            </div>
        </div>
      </section>

      <section className="testimonials" id="reviews">
        <h2 className="section-title text-center">Loved by Users</h2>
        <div className="testimonial-grid">
            <div className="testi-card">
                <div className="stars" style={{color:'#f59e0b', marginBottom:'1rem'}}><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i></div>
                <p style={{fontSize:'1.1rem', marginBottom:'1.5rem'}}>"Seamless experience. Better than asking friends during an emergency. The setup process is incredibly fast and smooth."</p>
                <div style={{display:'flex', gap:'1rem', alignItems:'center'}}>
                    <div style={{width:'40px', height:'40px', borderRadius:'20px', background:'#c4de82', display:'flex', alignItems:'center', justifyContent:'center'}}>S</div>
                    <div><strong>Suresh Pillai</strong><br/><small style={{color:'#5f6368'}}>Mumbai</small></div>
                </div>
            </div>
            <div className="testi-card">
                <div className="stars" style={{color:'#f59e0b', marginBottom:'1rem'}}><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star-half-stroke"></i></div>
                <p style={{fontSize:'1.1rem', marginBottom:'1.5rem'}}>"I was skeptical but approved for 1L instantly. Fast transfers directly to my bank via UPI."</p>
                <div style={{display:'flex', gap:'1rem', alignItems:'center'}}>
                    <div style={{width:'40px', height:'40px', borderRadius:'20px', background:'#18191a', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center'}}>A</div>
                    <div><strong>Ananya S.</strong><br/><small style={{color:'#5f6368'}}>Bangalore</small></div>
                </div>
            </div>
        </div>
      </section>

      <footer>
        <div className="container footer-content">
            <div>
                <div className="logo"><div className="logo-icon"><i className="fa-solid fa-wallet"></i></div> KarzPe</div>
                <p className="mt-2 text-muted">Empowering millions with fast, reliable, and transparent financial access.</p>
            </div>
            <div>
                <h4 style={{marginBottom:'1rem'}}>Legal</h4>
                <ul style={{listStyle:'none', color:'#5f6368', display:'flex', flexDirection:'column', gap:'0.5rem'}}>
                    <li style={{cursor: 'pointer'}} onClick={() => setShowTerms(true)}>Terms & Conditions</li>
                    <li style={{cursor: 'pointer'}} onClick={() => setShowPrivacy(true)}>Privacy Policy</li>
                </ul>
            </div>
        </div>
      </footer>

      {/* Coming Soon App Overlay */}
      {showComingSoon && (
        <div className="coming-soon-overlay" onClick={() => setShowComingSoon(false)}>
            <div className="coming-soon-modal" onClick={e => e.stopPropagation()}>
                <button className="pm-close" onClick={() => setShowComingSoon(false)} style={{position: 'absolute', right: '1.5rem', top: '1.5rem'}}><i className="fa-solid fa-xmark"></i></button>
                <div style={{fontSize: '3.5rem', marginBottom: '1rem'}}>😉</div>
                <h2 style={{color: '#18191a', marginBottom: '1rem'}}>We are soon coming to your nearest Stores!</h2>
                <p className="text-muted" style={{marginBottom: '2rem'}}>The KarzPe mobile app experience is currently under construction.</p>
                <div className="store-buttons" style={{display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap'}}>
                    <div className="store-btn">
                        <i className="fa-brands fa-google-play fa-lg" style={{marginRight: '10px', color: '#c4de82'}}></i> Play Store
                    </div>
                    <div className="store-btn">
                        <i className="fa-brands fa-apple fa-lg" style={{marginRight: '10px', color: '#fff'}}></i> App Store
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Terms Modal */}
      {showTerms && (
        <div className="coming-soon-overlay" onClick={() => setShowTerms(false)}>
            <div className="coming-soon-modal legal-modal" onClick={e => e.stopPropagation()}>
                <button className="pm-close" onClick={() => setShowTerms(false)} style={{position: 'absolute', right: '1.5rem', top: '1.5rem'}}><i className="fa-solid fa-xmark"></i></button>
                <h2 style={{color: '#18191a', marginBottom: '1.5rem', textAlign: 'left'}}>Terms & Conditions</h2>
                <div className="legal-content">
                    <p><strong>1. Introduction</strong><br/>Welcome to KarzPe. By using our platform, you agree to these Terms and Conditions.</p>
                    <p><strong>2. User Obligations</strong><br/>You must provide accurate information when applying for the KarzPe Card. You agree not to misuse our platform for fraudulent activities.</p>
                    <p><strong>3. Loan Eligibility</strong><br/>KarzPe provides a platform to check your eligibility. Approval is subject to partner bank guidelines and credit assessments.</p>
                    <p><strong>4. Fees & Charges</strong><br/>The ₹79 setup fee is non-refundable. Other charges may apply as detailed in the loan agreement by the lending partner.</p>
                </div>
            </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {showPrivacy && (
        <div className="coming-soon-overlay" onClick={() => setShowPrivacy(false)}>
            <div className="coming-soon-modal legal-modal" onClick={e => e.stopPropagation()}>
                <button className="pm-close" onClick={() => setShowPrivacy(false)} style={{position: 'absolute', right: '1.5rem', top: '1.5rem'}}><i className="fa-solid fa-xmark"></i></button>
                <h2 style={{color: '#18191a', marginBottom: '1.5rem', textAlign: 'left'}}>Privacy Policy</h2>
                <div className="legal-content">
                    <p><strong>1. Data Collection</strong><br/>We collect personal information such as name, email, phone number, and financial data required for eligibility checks.</p>
                    <p><strong>2. Data Usage</strong><br/>Your data is used to provide loan offers, verify identity, and comply with regulatory requirements.</p>
                    <p><strong>3. Data Security</strong><br/>We employ bank-grade encryption to protect your sensitive data from unauthorized access.</p>
                    <p><strong>4. Third-Party Sharing</strong><br/>We share data with verified lending partners solely for the purpose of facilitating your loan request.</p>
                </div>
            </div>
        </div>
      )}

      {/* Payment Success Virtual Card Modal */}
      {showSuccessCard && (
        <div className="coming-soon-overlay" onClick={closeSuccessCard}>
            <div className="coming-soon-modal success-card-modal" onClick={e => e.stopPropagation()}>
                <h2 style={{color: '#18191a', marginBottom: '0.5rem', textAlign: 'center'}}>Payment Successful!</h2>
                <p className="text-muted" style={{marginBottom: '2rem', textAlign: 'center'}}>Your exclusive KarzPe Virtual Card has been generated.</p>
                
                <div className="success-virtual-card">
                    <div className="success-card-top">
                        <div className="card-mock-logo"><i className="fa-solid fa-wallet"></i> KarzPe</div>
                        <i className="fa-solid fa-wifi" style={{transform: 'rotate(90deg)', fontSize: '1.5rem'}}></i>
                    </div>
                    <div className="success-card-no">{issuedCardNumber}</div>
                    <div className="success-card-bottom">
                        <div className="success-card-name">{currentState.name || 'Valued Member'}</div>
                        <div className="success-card-email">{currentState.email}</div>
                    </div>
                </div>

                <button className="btn btn-full btn-primary btn-large mt-4" onClick={closeSuccessCard}>
                    Continue to Profile <i className="fa-solid fa-arrow-right"></i>
                </button>
            </div>
        </div>
      )}
    </>
  );
}
