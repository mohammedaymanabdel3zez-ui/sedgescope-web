import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import Logo from '../../components/Logo'
import { usePageTitle } from '../../components/usePageTitle'
import farm from '../../assets/art/farm.svg'
import cart from '../../assets/art/cart.svg'
import soil from '../../assets/art/soil.svg'
import bulb from '../../assets/art/bulb.svg'
import look from '../../assets/screens/look.webp'
import found from '../../assets/screens/found.webp'
import patch from '../../assets/screens/patch.webp'
import homeAr from '../../assets/screens/home-ar.webp'
import foundAr from '../../assets/screens/found-ar.webp'
import './home.css'

const steps = [
  { img: look, alt: 'App screen: looking for nutsedge', title: 'It looks for the base', text: 'The camera marks a shoot only when it can see where it meets the soil.' },
  { img: found, alt: 'App screen: nutsedge found, confirm on the cart', title: 'You confirm on the cart', text: 'Nothing moves from the phone. Someone has to stand next to the cart.' },
  { img: patch, alt: 'App screen: history of one marked spot', title: 'You come back to check', text: 'The spot keeps its marker, so the second visit is at the same place.' },
]
const limits = [
  ['See tubers under the soil', 'The camera only sees leaves.'],
  ['Clear a field in one pass', 'Return visits are part of the plan.'],
  ['Drive itself', 'Someone always walks with it.'],
]
const farmerApp = import.meta.env.VITE_FARMER_APP_URL

const Phone = ({ src, alt }: { src: string; alt: string }) => <img className="phone" src={src} alt={alt} width={390} height={796} loading="lazy" decoding="async" />

export default function Home() {
  usePageTitle()
  return (
    <>
      <header className="top">
        <Link to="/" aria-label="SedgeScope home"><Logo /></Link>
        <nav aria-label="Main">
          <a href="#problem">The problem</a>
          <a href="#how">How it works</a>
          <a href="#team">Team</a>
          <a className="ar" href="#farmers" lang="ar" dir="rtl">للمزارع</a>
          <Link className="dash" to="/dashboard">Open dashboard</Link>
        </nav>
      </header>
      <main>
        <section className="hero">
          <div className="hero-text">
            <h1>The leaf is easy. The tuber is the problem.</h1>
            <div>
              <p>SedgeScope finds purple nutsedge between crop rows, checks that the base is visible, and waits for you to say yes.</p>
              <a className="btn" href="#how"><span>See how it works</span><Icon name="chevron" size={20} /></a>
            </div>
          </div>
          <div className="field-art">
            <img className="farm" src={farm} alt="" />
            <img className="cart" src={cart} alt="The SedgeScope cart standing at the edge of a planted field" />
          </div>
        </section>

        <section className="problem" id="problem">
          <div className="problem-text">
            <h2>Pull the shoot and the chain below stays alive.</h2>
            <p>Purple nutsedge grows from tubers linked under the soil. Remove what you can see and another one can send up a new shoot.</p>
            <strong>35 cm</strong>
            <p className="small">Deepest point tubers emerged from in sandy soil. <a href="https://doi.org/10.3390/su17219543">Benvenuti, 2025</a></p>
          </div>
          <div className="soil" style={{ backgroundImage: `url("${soil}")` }} role="img" aria-label="Nutsedge growing in soil" />
          <figure className="bulb">
            <img src={bulb} alt="Drawing of a nutsedge plant with its bulb and rhizomes under the soil" loading="lazy" />
            <figcaption>What the camera can’t see</figcaption>
          </figure>
        </section>

        <section className="how" id="how">
          <h2>One row, start to finish</h2>
          <ol>
            {steps.map(s => (
              <li key={s.title}>
                <Phone src={s.img} alt={s.alt} />
                <div><h3>{s.title}</h3><p>{s.text}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="farmers" id="farmers" lang="ar" dir="rtl">
          <div className="farmers-text">
            <h2>التطبيق بيتكلم بلدي</h2>
            <p>العربية بتوريك السعد فين، وإنت اللي تقول آه أو لأ. ولو مش عايز تقرا، دوس «اسمع» وهو يقولهالك.</p>
            {farmerApp && <a className="btn" href={farmerApp}><span>شوف نسخة المزارع</span><Icon name="chevron" size={20} /></a>}
          </div>
          <div className="farmers-phones">
            <Phone src={foundAr} alt="شاشة التطبيق: لقينا سعد هنا" />
            <Phone src={homeAr} alt="شاشة التطبيق الرئيسية بالعربي" />
          </div>
        </section>

        <section className="limits">
          <h2>What it can’t do yet</h2>
          <div>
            <dl>{limits.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
            <p id="team">Ayat Mohamed, Mariam Taha, Khaled Mohamed, Antonios Tharwat, Adam Mostafa and Mohamed Ayman. Supervised by Dr. Samar Nadi and Eng. Nagwa Gamal.</p>
          </div>
        </section>
      </main>
      <footer className="foot"><Logo light /><p>Faculty of Computer Science, Nahda University in Beni Suef, 2026</p></footer>
    </>
  )
}
