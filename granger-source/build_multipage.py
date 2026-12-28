#!/usr/bin/env python3
"""Generates all 14 static HTML pages + data fallback + minified production build."""
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
DEV = os.path.join(ROOT, "dev")
DATA = os.path.join(ROOT, "data")

FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com" />'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />'
    '<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />'
)

def head_meta(base: str, title: str, desc: str) -> str:
    return (
        f'<meta name="description" content="{desc}" />'
        '<meta name="theme-color" content="#149EB8" />'
        f'<meta property="og:title" content="{title}" />'
        f'<meta property="og:description" content="{desc}" />'
        '<meta property="og:type" content="website" />'
        f'<meta property="og:image" content="{base}assets/brand/og-image.png" />'
        '<meta name="twitter:card" content="summary_large_image" />'
        f'<link rel="icon" type="image/svg+xml" href="{base}assets/brand/favicon.svg" />'
        f'<link rel="icon" type="image/png" sizes="32x32" href="{base}assets/brand/favicon-32x32.png" />'
        f'<link rel="icon" type="image/png" sizes="16x16" href="{base}assets/brand/favicon-16x16.png" />'
        f'<link rel="apple-touch-icon" sizes="180x180" href="{base}assets/brand/apple-touch-icon.png" />'
        f'<link rel="manifest" href="{base}assets/brand/site.webmanifest" />'
    )

def minify_html(text: str) -> str:
    text = re.sub(r"<!--(?!\[if).*?-->", "", text, flags=re.S)
    text = re.sub(r">\s+<", "><", text)
    text = re.sub(r"\s{2,}", " ", text)
    return text.strip()

def nav_html(base: str, current: str) -> str:
    anchor_prefix = "" if base == "" else f"{base}index.html"
    items = [
        ("product", f"{anchor_prefix}#product-showcase", 'Product <span class="nav-badge">New</span>', "nav-with-badge"),
        ("training", f"{anchor_prefix}#training", "Training", ""),
        ("events", f"{anchor_prefix}#events", "Events", ""),
        ("team", f"{anchor_prefix}#team", "Team", ""),
        ("about", f"{anchor_prefix}#about", "About", ""),
    ]
    links = []
    for key, href, label, extra in items:
        cls = " ".join(x for x in [extra, "is-current" if key == current else ""] if x)
        links.append(f'<a href="{href}" class="{cls}">{label}</a>')
    mobile_links = "".join(f'<a href="{h}">{re.sub(r"<[^>]+>", "", lbl).strip()}</a>' for _, h, lbl, _ in items)
    return f"""
      <div class="header-main">
        <div class="header-left">
          <a href="{base}index.html" class="brand-logo" aria-label="ZMASH Home"><img src="{base}assets/brand/zmash-logo-light.svg" alt="" width="22" height="22" class="brand-mark brand-mark-light" /><img src="{base}assets/brand/zmash-logo-dark.svg" alt="" width="22" height="22" class="brand-mark brand-mark-dark" /><span>ZMASH</span></a>
          <nav class="main-nav" aria-label="Primary navigation">{''.join(links)}</nav>
        </div>
        <div class="header-right">
          <div class="utility-capsule">
            <button type="button" class="utility-btn utility-moon" id="searchOpenBtn" aria-label="Search site" title="Search (Ctrl+K)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </button>
            <button type="button" class="utility-btn utility-sun" id="openCartBtn" aria-label="Open shopping cart" title="Cart">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              <span class="cart-count" data-cart-count hidden>0</span>
            </button>
          </div>
          <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Open menu" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>
      </div>
      <div class="mobile-nav" id="mobileNav" aria-hidden="true">
        <a href="{base}index.html">Home</a>
        {mobile_links}
        <a href="{base}pages/cart.html">Shopping Cart</a>
        <a href="{base}pages/orders.html">My Orders</a>
        <a href="{base}pages/activity.html">Activity Tracking</a>
        <a href="{base}pages/resources.html">Resources</a>
        <a href="{base}pages/contact.html">Get in Touch</a>
        <button type="button" id="mobileSearchBtn">Search Site</button>
        <button type="button" class="mobile-cart-btn">Open Cart</button>
      </div>"""

def footer_html(base: str) -> str:
    return f"""
    <footer class="footer-card">
      <div class="footer-top">
        <div class="footer-media-card">
          <img src="{base}assets/images/clay-shuttlecocks.jpg" alt="Explore badminton court experiences" loading="lazy" />
          <div class="footer-media-scrim"></div>
          <span class="footer-media-kicker">• NEW EXPERIENCE</span>
          <div class="footer-media-bottom">
            <h3>Explore<br />More</h3>
            <a href="{base}pages/training.html" class="circle-nav-btn white sm" aria-label="Explore badminton training">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
            </a>
          </div>
        </div>
        <div class="footer-center">
          <h2>We’re doing everything<br />for future badminton.</h2>
          <div class="chip-row compact">
            <a href="{base}pages/training.html" class="soft-chip subtle">Coach &amp; Court Access</a>
            <a href="{base}pages/events.html" class="soft-chip subtle">Priority Tournament</a>
            <a href="{base}pages/product.html" class="soft-chip subtle">Gear &amp; Rewards</a>
          </div>
        </div>
        <div class="footer-right">
          <div class="footer-links-cols">
            <ul>
              <li><a href="{"" if base == "" else base + "index.html"}#product-showcase">Product</a></li>
              <li><a href="{base}pages/cart.html">Cart</a></li>
              <li><a href="{base}pages/orders.html">My Orders</a></li>
              <li><a href="{base}pages/resources.html">Resources</a></li>
            </ul>
            <ul>
              <li><a href="{"" if base == "" else base + "index.html"}#training">Training</a></li>
              <li><a href="{"" if base == "" else base + "index.html"}#events">Events</a></li>
              <li><a href="{"" if base == "" else base + "index.html"}#team">Team</a></li>
              <li><a href="{base}pages/contact.html">Contact ↗</a></li>
            </ul>
          </div>
          <button type="button" class="footer-orange-orb" id="scrollTopBtn" aria-label="Back to top">
            <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <circle cx="20" cy="20" r="2.2" fill="#FFFFFF"/><circle cx="20" cy="11" r="2" fill="#FFFFFF"/>
              <circle cx="20" cy="29" r="2" fill="#FFFFFF"/><circle cx="11" cy="20" r="2" fill="#FFFFFF"/>
              <circle cx="29" cy="20" r="2" fill="#FFFFFF"/><circle cx="13.6" cy="13.6" r="1.8" fill="#FFFFFF"/>
              <circle cx="26.4" cy="13.6" r="1.8" fill="#FFFFFF"/><circle cx="13.6" cy="26.4" r="1.8" fill="#FFFFFF"/>
              <circle cx="26.4" cy="26.4" r="1.8" fill="#FFFFFF"/><circle cx="20" cy="5" r="1.4" fill="#FFFFFF" opacity="0.8"/>
              <circle cx="20" cy="35" r="1.4" fill="#FFFFFF" opacity="0.8"/><circle cx="5" cy="20" r="1.4" fill="#FFFFFF" opacity="0.8"/>
              <circle cx="35" cy="20" r="1.4" fill="#FFFFFF" opacity="0.8"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="footer-meta-row">
        <div><p>San Diego — California</p><p>Jakarta — Indonesia</p></div>
        <div class="footer-meta-right"><a href="mailto:hello@zmash.com">hello@zmash.com</a><span>©2026 Design by Zahrah</span></div>
      </div>
      <div class="footer-legal-strip">
        <a href="{base}pages/resources.html">Privacy Policy</a>
        <span>EST — 2026</span>
        <a href="{base}pages/resources.html">Terms &amp; Conditions</a>
      </div>
      <div class="footer-wordmark-wrap" aria-hidden="true"><span class="footer-wordmark">ZMASH</span></div>
      <div class="footer-bottom-row">
        <div class="chip-row compact">
          <a href="{base}pages/resources.html#local-architecture" class="soft-chip subtle">Website Attachment</a>
          <a href="{base}pages/resources.html" class="soft-chip subtle">Resources</a>
        </div>
        <span class="copyright-note">©2026 All Right Reserved</span>
      </div>
    </footer>"""

def build_home() -> str:
    return f"""<!doctype html>
<html lang="en" data-base="">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ZMASH — Badminton Sportainment Platform</title>
  {head_meta("", "ZMASH — Badminton Sportainment Platform", "Complete multi-page badminton training, gear, events, team, and activity tracking platform.")}
  {FONTS}
  <link rel="stylesheet" href="assets/css/style.min.css" />
  <link rel="stylesheet" href="assets/css/pages.min.css" />
</head>
<body>
  <section class="hero" id="top">
    <header class="site-header">
      {nav_html("", "")}
      <div class="header-sub">
        <span class="header-sub-left">CUSTOM BADMINTON WELLNESS</span>
        <a href="pages/contact.html" class="header-sub-right">GET IN TOUCH</a>
      </div>
    </header>
    <div class="hero-stage-mobile">
      <img src="assets/images/hero-badminton-court.jpg" alt="Turquoise badminton court with diagonal golden line and feather shuttlecock" class="hero-mobile-img" />
      <div class="hero-mobile-scrim" aria-hidden="true"></div>
      <div class="hero-mobile-scrim-side" aria-hidden="true"></div>
      <div class="hero-mobile-copy">
        <h2>A new species<br />of sportainment.</h2>
        <p class="hero-mobile-subtitle">
          <span class="hero-mobile-dot-icon" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>
          <span>Improve your footwork — smash &amp; rally well</span>
        </p>
      </div>
      <div class="hero-mobile-wordmark" aria-hidden="true">
        <svg viewBox="0 0 1376 310" class="hero-mobile-wordmark-svg">
          <text x="688" y="258" text-anchor="middle" fill="#FFFFFF" class="hero-wordmark-svg">ZMASH</text>
        </svg>
      </div>
    </div>
    <div class="hero-stage">
      <svg class="hero-svg" viewBox="0 0 1376 768" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Turquoise badminton court with diagonal golden line and feather shuttlecock overlapping the ZMASH wordmark">
        <defs>
          <clipPath id="shuttleClip"><path d="M758,472 C748,496 768,526 802,526 C830,526 844,504 868,472 L958,408 L1048,334 L1022,272 L912,210 L862,190 L824,234 L794,412 Z" /></clipPath>
          <linearGradient id="heroScrim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#052a38" stop-opacity="0.34" />
            <stop offset="32%" stop-color="#052a38" stop-opacity="0.06" />
            <stop offset="100%" stop-color="#052a38" stop-opacity="0.14" />
          </linearGradient>
        </defs>
        <image href="assets/images/hero-badminton-court.jpg" x="0" y="0" width="1376" height="768" preserveAspectRatio="xMidYMid slice" />
        <rect width="1376" height="768" fill="url(#heroScrim)" />
        <text x="688" y="704" text-anchor="middle" fill="#FFFFFF" class="hero-wordmark-svg">ZMASH</text>
        <image href="assets/images/hero-badminton-court.jpg" x="0" y="0" width="1376" height="768" preserveAspectRatio="xMidYMid slice" clip-path="url(#shuttleClip)" />
      </svg>
      <div class="hero-copy">
        <h1>A new species<br />of sportainment.</h1>
        <p class="hero-subtitle">
          <span class="hero-dot-icon" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>
          <span>Improve your footwork — smash &amp; rally well</span>
        </p>
      </div>
    </div>
  </section>

  <main class="page-wrap">
    <section class="section benefit-section" id="benefit">
      <div class="benefit-grid">
        <div class="benefit-left">
          <p class="kicker"><span class="kicker-dot"></span>THE BENEFIT</p>
          <h2 class="section-heading">Explore <span class="inline-media-pill" aria-hidden="true"><img src="assets/images/clay-shuttlecocks.jpg" alt="" loading="lazy" /></span> our<br />flexible of activity.</h2>
          <div class="chip-row">
            <a href="pages/resources.html#eating-after-game" class="soft-chip">Eating After the Game</a>
            <a href="pages/product-detail.html?id=match-jersey-pro" class="soft-chip">Game Jersey</a>
          </div>
          <div class="accordion" id="benefitAccordion">
            <div class="accordion-item is-open" data-acc="connections">
              <button type="button" class="accordion-trigger" aria-expanded="true"><span>Connections</span><span class="accordion-icon">−</span></button>
              <div class="accordion-panel"><p>Built to connect badminton players — doubles partners, certified coaches, and open courts that keep every rally moving forward.</p></div>
            </div>
            <div class="accordion-item" data-acc="package">
              <button type="button" class="accordion-trigger" aria-expanded="false"><span>Sport Package</span><span class="accordion-icon">+</span></button>
              <div class="accordion-panel"><p>Seasonal badminton passes bundling court bookings, feather shuttle tubes, and weekend tournaments. <a href="pages/training-detail.html?id=sport-package-pass" style="color:var(--orange);font-weight:600">Open Sport Package →</a></p></div>
            </div>
          </div>
        </div>
        <div class="benefit-card">
          <div class="benefit-card-copy">
            <div>
              <p class="est-label"><span class="est-icon">⏱</span>EST — 2026</p>
              <p class="benefit-desc">Smart badminton features built to sharpen split-steps, net touch, and everyday rally precision.</p>
            </div>
            <div>
              <h3 class="vision-title">Visionary<br />Precision Play</h3>
              <a href="pages/training.html" class="btn-black-pill"><span>Join Now!</span><span>→</span></a>
            </div>
          </div>
          <div class="benefit-card-media">
            <img src="assets/images/clay-shuttlecocks.jpg" alt="Terracotta badminton court with three white feather shuttlecocks" loading="lazy" />
            <a href="pages/product.html?category=Shuttlecocks" class="media-badge-top">Court Pass Sale</a>
            <div class="floating-stat-card">
              <span class="stat-kicker">Badminton Court</span>
              <div class="stat-value-row"><strong>86%</strong><span>Member</span></div>
              <a href="pages/training-detail.html?id=sport-package-pass" class="stat-boost-btn">Boost</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section program-section" id="training">
      <div class="white-surface program-card">
        <div class="program-top-bar">
          <div class="chip-row compact">
            <a href="pages/events.html?category=Challenge" class="soft-chip muted">Shuttle Challenges</a>
            <a href="pages/events.html?category=Tournament" class="soft-chip muted">Doubles Tournaments</a>
          </div>
          <p class="kicker"><span class="kicker-dot"></span>THE PROGRAM</p>
        </div>
        <div class="program-headline-row">
          <h2 class="section-heading">Elevate your <span class="inline-media-pill" aria-hidden="true"><img src="assets/images/hero-badminton-court.jpg" alt="" loading="lazy" /></span> badminton<br />with handpicked featured.</h2>
          <p class="program-aside">Your badminton journey starts<br />right here with us and the crew.</p>
        </div>
        <div class="program-grid">
          <div class="program-index-col">
            <div>
              <div class="counter-num-wrap"><span class="counter-num" id="programIndex">01</span><span class="counter-total">/8</span></div>
              <p class="counter-label" id="programLabel">Beginner<br />Individual</p>
            </div>
            <div class="carousel-controls">
              <button type="button" class="circle-nav-btn outline" id="programPrev" aria-label="Previous program">←</button>
              <button type="button" class="circle-nav-btn orange" id="programNext" aria-label="Next program">→</button>
            </div>
          </div>
          <div class="program-dark-card">
            <p class="dark-card-copy" id="programDarkCopy">One-on-one coaching tailored to grip fundamentals and court movement.</p>
            <div class="dark-card-footer">
              <a href="pages/events.html" class="live-tag">Live Courts</a>
              <a href="pages/training.html" class="domain-pill">All Programs</a>
            </div>
          </div>
          <a id="programDetailLink" href="pages/training-detail.html?id=single-session" class="program-photo-card">
            <img id="programPhoto" src="assets/images/green-badminton-court.jpg" alt="Featured badminton program" loading="lazy" />
            <div class="photo-scrim"></div>
            <span class="photo-tag-top-left" id="programVenue">Badminton Hall</span>
            <div class="photo-stat-top-right"><span class="stat-orange-dot">⚡</span><strong id="programMembersTop">$99</strong><span>Session</span></div>
            <div class="photo-bottom-content">
              <p class="photo-members-inline" id="programMembersInline">1.20k Enrolled</p>
              <h3 id="programTitle">Single Session</h3>
              <p class="photo-location">View Training Details →</p>
            </div>
          </a>
        </div>
      </div>
    </section>

    <section class="section" id="product-showcase">
      <div class="home-section-head">
        <div>
          <p class="kicker"><span class="kicker-dot" style="background:var(--orange)"></span>SHOP GEAR</p>
          <h2 class="section-heading">Explore <span class="inline-media-pill" aria-hidden="true"><img src="assets/images/green-badminton-court.jpg" alt="" loading="lazy" /></span> our<br />badminton products.</h2>
        </div>
        <div class="home-carousel-controls">
          <button type="button" class="circle-nav-btn outline" id="prodScrollPrev" aria-label="Scroll products left">←</button>
          <button type="button" class="circle-nav-btn orange" id="prodScrollNext" aria-label="Scroll products right">→</button>
          <a href="pages/product.html" id="homeProductMoreLink" class="btn-dark-link">View All Products ↗</a>
        </div>
      </div>
      <div class="home-product-toolbar">
        <div class="filter-pills" id="homeProductFilters"></div>
        <span class="local-note" id="homeProductCount">Swipe or use arrows</span>
      </div>
      <div class="product-carousel-track" id="homeProductTrack" aria-label="Horizontal product showcase"></div>

      <div class="rec-box">
        <div class="home-section-head">
          <div>
            <p class="kicker"><span class="kicker-dot" style="background:var(--orange)"></span>RECOMMENDED FOR YOU</p>
            <h3 class="section-heading" style="font-size:clamp(24px,2.8vw,32px)">Top picks for your next match.</h3>
          </div>
          <a href="pages/product.html" class="soft-chip white-pill">See Full Catalog →</a>
        </div>
        <div class="rec-grid" id="homeRecommendedGrid"></div>
      </div>
    </section>

    <section class="section tracking-section" id="features">
      <div class="tracking-grid">
        <div class="tracking-visual">
          <img src="assets/images/badminton-sky-net.jpg" alt="White badminton shuttlecock soaring above net against blue sky" loading="lazy" />
          <a id="activityCardLink" href="pages/activity.html?tab=activity" class="activity-dashboard" aria-label="Open Activity Tracking page">
            <div class="dash-header"><span class="dash-title" id="metricTitle">Activity</span><span class="dash-badge" id="metricBadge">• 87%</span></div>
            <div class="dash-primary-metric"><strong id="metricPrimaryValue">2.780</strong><span id="metricPrimaryUnit">Cal</span></div>
            <p class="dash-sub" id="metricSub">You improved overall rally endurance</p>
            <svg viewBox="0 0 320 90" class="dash-chart" preserveAspectRatio="none">
              <line x1="0" y1="22" x2="320" y2="22" stroke="#E8EAF0" stroke-dasharray="3 4" />
              <line x1="0" y1="50" x2="320" y2="50" stroke="#E8EAF0" stroke-dasharray="3 4" />
              <path id="chartFill" d="M0 70 C35 60, 55 30, 88 46 C120 60, 145 52, 180 32 C215 12, 245 48, 275 34 C295 24, 308 18, 320 20 L320 90 L0 90 Z" fill="rgba(255,77,11,0.14)" />
              <path id="chartStroke" d="M0 70 C35 60, 55 30, 88 46 C120 60, 145 52, 180 32 C215 12, 245 48, 275 34 C295 24, 308 18, 320 20" fill="none" stroke="#FF4D0B" stroke-width="2.2" stroke-linecap="round" />
              <circle id="chartDot1" cx="88" cy="46" r="3.5" fill="#FFF" stroke="#FF4D0B" stroke-width="2" />
              <circle id="chartDot2" cx="180" cy="32" r="4" fill="#FF4D0B" stroke="#FFF" stroke-width="2" />
              <circle id="chartDot3" cx="275" cy="34" r="3.5" fill="#FFF" stroke="#FF4D0B" stroke-width="2" />
            </svg>
            <div class="dash-stats-row">
              <div class="dash-stat"><span><i class="dot orange"></i><em id="subLabel1">Footwork</em></span><strong id="subVal1">127</strong> <small id="subUnit1">Cal</small></div>
              <div class="dash-stat"><span><i class="dot orange"></i><em id="subLabel2">Rallies</em></span><strong id="subVal2">386</strong> <small id="subUnit2">Cal</small></div>
              <div class="dash-stat"><span><i class="dot orange"></i><em id="subLabel3">Drills</em></span><strong id="subVal3">249</strong> <small id="subUnit3">Cal</small></div>
            </div>
          </a>
        </div>
        <div class="tracking-copy">
          <div>
            <p class="kicker"><span class="kicker-dot"></span>FEATURED FEATURES</p>
            <h2 class="section-heading">Stay motivated with<br />rally <span class="inline-media-pill" aria-hidden="true"><img src="assets/images/badminton-sky-net.jpg" alt="" loading="lazy" /></span> tracking.</h2>
            <div class="feature-icon-row" role="tablist">
              <button type="button" class="feature-icon-btn is-active" data-metric="activity" role="tab" aria-selected="true" aria-label="Activity">⚡</button>
              <button type="button" class="feature-icon-btn" data-metric="smash" role="tab" aria-selected="false" aria-label="Smash Speed">↗</button>
              <button type="button" class="feature-icon-btn" data-metric="distance" role="tab" aria-selected="false" aria-label="Court Move">◎</button>
              <a href="pages/activity.html" class="feature-count-pill">8+</a>
            </div>
          </div>
          <div class="tracking-bottom">
            <div>
              <p class="tracking-desc">Record — every rally, smash, and split-step to elevate match performance.</p>
              <span class="tracking-sync-label">LOCAL JSON &amp; SYNC READY</span>
              <div class="explore-cta-row">
                <a href="pages/activity.html" class="big-orange-btn" aria-label="Explore Activity Tracking">↗</a>
                <span class="explore-label">EXPLORE<br />MORE</span>
              </div>
            </div>
            <div class="coming-soon-card">
              <div class="coming-soon-img">
                <img src="assets/images/hero-badminton-court.jpg" alt="Smash analytics preview" loading="lazy" />
                <div class="coming-soon-overlay"></div>
                <span class="coming-year">• 2026</span>
                <a href="pages/activity.html?tab=smash" class="view-more-pill">View More</a>
                <p class="coming-title">SMASH ANALYTICS</p>
              </div>
              <div class="coming-soon-footer"><span>Open Tracker →</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section events-section" id="events">
      <div class="events-dark-card">
        <div class="events-header">
          <div>
            <p class="kicker light"><span class="kicker-dot white"></span>CURRENT EVENTS</p>
            <a href="pages/events.html" class="events-more-link">View All Events ↗</a>
          </div>
          <h2 class="events-heading">To win over <span class="inline-media-pill" aria-hidden="true"><img src="assets/images/hero-badminton-court.jpg" alt="" loading="lazy" /></span> badminton-minded players with <span class="inline-leaf-pill" aria-hidden="true">✦</span> feather craft and court technology.</h2>
        </div>
        <div class="events-body">
          <div class="events-list" id="eventsList" role="list"></div>
          <a id="floatingEventLink" href="pages/event-detail.html?id=youth-badminton-camp" class="events-floating-photo" aria-label="Open highlighted event">
            <img src="assets/images/badminton-shoes-court.jpg" alt="Badminton camp court preview" loading="lazy" />
          </a>
        </div>
      </div>
    </section>

    <section class="section" id="team">
      <div class="home-section-head">
        <div>
          <p class="kicker"><span class="kicker-dot"></span>COACHES &amp; TEAM</p>
          <h2 class="section-heading">Meet the minds behind<br />every winning rally.</h2>
        </div>
      </div>
      <div class="home-team-grid" id="homeTeamGrid"></div>
    </section>

    <section class="section testimonial-section" id="about">
      <div class="home-about-card">
        <div class="home-about-media">
          <img src="assets/images/green-badminton-court.jpg" alt="ZMASH badminton collective court" loading="lazy" />
          <span>EST — 2026 · San Diego &amp; Jakarta</span>
        </div>
        <div>
          <p class="kicker"><span class="kicker-dot" style="background:var(--orange)"></span>ABOUT ZMASH</p>
          <h2 class="section-heading">A new species of badminton sportainment.</h2>
          <p style="margin:12px 0 0;font-size:14px;line-height:1.6;color:var(--ink-muted)">Founded as a design-driven badminton collective, ZMASH unites tournament-grade courts, carbon racket craftsmanship, guided coaching, and simple local-first performance tracking into one calm, modern platform.</p>
          <div class="home-about-pillars">
            <div class="home-pillar"><small>01 · Mission</small><h4>Elevate Everyday Rallies</h4><p>Accessible coaching, feather shuttles, and doubles communities.</p></div>
            <div class="home-pillar"><small style="color:var(--orange)">02 · Vision</small><h4>Built for Future Health</h4><p>Modern indoor halls combining movement science and community.</p></div>
            <div class="home-pillar"><small>03 · Philosophy</small><h4>Footwork First, Always</h4><p>Split-step timing, safe lunges, and calm shot selection.</p></div>
          </div>
          <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap">
            <a href="pages/contact.html" class="btn-dark-link">Contact Our Team ↗</a>
          </div>
        </div>
      </div>
      <div class="testimonial-header">
        <h2 class="section-heading">What <span class="inline-media-pill" aria-hidden="true"><img src="assets/images/badminton-session-serve.jpg" alt="" loading="lazy" /></span> players are<br />honestly saying right now</h2>
        <div class="testimonial-kicker-stack">
          <p class="kicker"><span class="kicker-dot"></span>Testimonial</p>
        </div>
      </div>
      <div class="testimonial-grid">
        <article class="white-surface testimonial-card">
          <div>
            <p class="kicker"><span class="kicker-dot"></span><span id="reviewIndex">1/20</span></p>
            <blockquote class="review-quote" id="reviewQuote">“The rally tracker keeps my footwork sharp, and the doubles crew pushes me to keep improving. It’s the perfect mix of fun and badminton”</blockquote>
            <div class="review-stars"><span class="stars-row">★★★★★</span><strong id="reviewRating">4.8</strong></div>
          </div>
          <div class="review-footer">
            <div><h3 class="review-author" id="reviewAuthor">Benedeta Chan</h3><p class="review-role" id="reviewRole">Club Doubles Player in China</p></div>
            <div class="review-next-capsule">
              <button type="button" class="review-prev-btn" id="reviewPrev" aria-label="Previous review">‹</button>
              <button type="button" class="circle-nav-btn orange sm" id="reviewNext" aria-label="Next review">→</button>
            </div>
          </div>
        </article>
        <article class="session-card">
          <img src="assets/images/badminton-session-serve.jpg" alt="White badminton shuttlecock hovering above racket strings" loading="lazy" />
          <div class="session-scrim"></div>
          <div class="session-top">
            <div class="session-badges"><span class="session-pill">Certified Coach</span><span class="session-pill">Shuttle &amp; Jersey</span></div>
            <span class="session-date">APR — MAY 2026</span>
          </div>
          <div class="session-center"><h3>Single Session</h3><p>Private Coaching — Beginner to Club</p><span class="price-pill"><strong>$99</strong> /Session</span></div>
          <div class="session-bottom">
            <span class="full-game-label">• FULL MATCH</span>
            <a href="pages/training-detail.html?id=single-session" class="circle-nav-btn white lg" aria-label="Open Single Session details">↗</a>
          </div>
        </article>
      </div>
    </section>

    {footer_html("")}
  </main>

  <script src="assets/js/data-fallback.min.js" defer></script>
  <script src="assets/js/core.min.js" defer></script>
  <script src="assets/js/home.min.js" defer></script>
</body>
</html>"""

def build_subpage(slug: str, nav_key: str, title: str, kicker: str, lead: str, hero_theme: str = "", custom_body: str = "") -> str:
    body_inner = custom_body or '<div id="pageRoot"></div>'
    hero_block = "" if slug == "contact" else f"""<section class="page-hero {hero_theme}">
    <div class="page-hero-inner">
      <div>
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>{kicker}</span></nav>
        <h1 class="page-title">{title}</h1>
        <p class="page-lead">{lead}</p>
      </div>
    </div>
  </section>"""
    main_section = f'<div id="pageRoot"></div>' if slug == "contact" else f'<section class="section">{body_inner}</section>'
    return f"""<!doctype html>
<html lang="en" data-base="../">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title} — ZMASH Badminton</title>
  {head_meta("../", f"{title} — ZMASH Badminton", lead)}
  {FONTS}
  <link rel="stylesheet" href="../assets/css/style.min.css" />
  <link rel="stylesheet" href="../assets/css/pages.min.css" />
</head>
<body class="is-subpage" data-page="{slug}">
  <header class="inner-header">{nav_html("../", nav_key)}</header>
  {hero_block}
  <main class="page-wrap">
    {main_section}
    {footer_html("../")}
  </main>
  <script src="../assets/js/data-fallback.min.js" defer></script>
  <script src="../assets/js/core.min.js" defer></script>
  <script src="../assets/js/ecommerce.min.js" defer></script>
  <script src="../assets/js/pages.min.js" defer></script>
</body>
</html>"""

ABOUT_BODY = """
<div class="detail-grid">
  <div class="detail-photo"><img src="../assets/images/green-badminton-court.jpg" alt="ZMASH badminton court" /></div>
  <div class="detail-panel">
    <p class="kicker"><span class="kicker-dot"></span>Brand Story</p>
    <h2 class="section-heading">A new species of badminton sportainment.</h2>
    <p style="font-size:14.5px;line-height:1.65;color:var(--ink-muted);margin-top:14px">Founded as a design-driven badminton collective, ZMASH unites tournament-grade courts, carbon racket craftsmanship, guided coaching, and simple local-first performance tracking into one calm, modern platform.</p>
    <div style="margin-top:24px;display:flex;gap:10px;flex-wrap:wrap">
      <a href="training.html" class="btn-orange-sm" style="padding:12px 22px">Explore Training</a>
      <a href="contact.html" class="btn-outline-sm" style="padding:12px 22px">Contact Our Team</a>
    </div>
  </div>
</div>
<div class="about-grid" style="margin-top:32px">
  <article class="info-card"><p class="kicker"><span class="kicker-dot"></span>01 · Mission</p><h3>Elevate Everyday Rallies</h3><p>Make structured badminton coaching, feather shuttles, and welcoming doubles communities accessible to beginners and competitive players alike.</p></article>
  <article class="info-card"><p class="kicker"><span class="kicker-dot"></span>02 · Vision</p><h3>Built for Future Healthiness</h3><p>Shape vibrant local sports halls where movement science, minimalist equipment design, and shared energy sustain lifelong fitness.</p></article>
  <article class="info-card"><p class="kicker"><span class="kicker-dot"></span>03 · Philosophy</p><h3>Footwork First, Always</h3><p>Every smash begins with balance. Our clinics prioritize split-step timing, joint-safe lunges, and calm shot selection under pressure.</p></article>
</div>
"""

def main():
    os.makedirs(os.path.join(DEV, "pages"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "pages"), exist_ok=True)
    os.makedirs(os.path.join(DEV, "assets", "js"), exist_ok=True)

    # Generate single-source-of-truth data-fallback.js from data/*.json
    fallback = {}
    for key in ["products", "categories", "training", "events", "team", "testimonials", "activity", "resources"]:
        with open(os.path.join(DATA, f"{key}.json"), encoding="utf-8") as f:
            fallback[key] = json.load(f)
    with open(os.path.join(DEV, "assets", "js", "data-fallback.js"), "w", encoding="utf-8") as f:
        f.write("window.__GRANGER_FALLBACK__=" + json.dumps(fallback, ensure_ascii=False) + ";")

    # Home
    home_src = build_home()
    with open(os.path.join(DEV, "index.html"), "w", encoding="utf-8") as f:
        f.write(home_src)
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(minify_html(home_src))

    # 17 real dedicated subpages (+ Home = 18 HTML pages)
    subpages = [
        ("product", "product", "Badminton Products", "Product", "Explore carbon-fiber rackets, feather shuttlecocks, non-marking court shoes, and match jerseys.", ""),
        ("product-detail", "product", "Product Details", "Product", "Full equipment specifications, SKU, stock availability, variants, quantity picker, and related badminton gear.", "light"),
        ("cart", "product", "Shopping Cart", "Cart", "Review items, update quantities within available stock, apply demo promo codes, and proceed to local checkout.", "light"),
        ("checkout", "product", "Checkout", "Checkout", "Complete customer details, shipping address, shipping method, and preferred payment note for a local demo order.", "light"),
        ("order-confirmation", "product", "Order Confirmation", "Confirmation", "Receipt summary with generated order number and local browser storage record.", "light"),
        ("orders", "product", "My Orders", "Orders", "Inspect locally stored demo orders, local order status, and printable receipts.", "light"),
        ("training", "training", "Training Programs", "Training", "From first grip fundamentals to advanced doubles rotations and pro jump-smash biomechanics.", ""),
        ("training-detail", "training", "Training Details", "Training", "Curriculum breakdown, session duration, included drills, and local demo enrollment.", "light"),
        ("events", "events", "Badminton Events", "Events", "Upcoming tournaments, youth camps, multi-shuttle speed drills, and community game days.", "dark"),
        ("event-detail", "events", "Event Details", "Events", "Complete schedule, requirements, court location, and local demo registration.", "dark"),
        ("team", "team", "Coaches & Team", "Team", "Meet our certified badminton coaches, biomechanics trainers, circuit players, and specialists.", ""),
        ("team-detail", "team", "Team Profile", "Team", "Background, coaching specialty, career highlights, and direct session booking.", "light"),
        ("activity", "training", "Activity Tracking", "Activity", "Review rally calorie output, smash speed benchmarks, and court coverage insights.", "dark"),
        ("about", "about", "About ZMASH", "About", "Our story, mission, vision, training philosophy, and global badminton community.", ""),
        ("testimonials", "about", "Player Reviews", "Reviews", "Honest ratings and reflections from club players, captains, and weekend regulars.", "light"),
        ("resources", "about", "Resources & Saved", "Resources", "Recovery guides, string tension charts, shuttle speeds, and locally saved favorites.", "light"),
        ("contact", "about", "Contact ZMASH", "Contact", "Reach our San Diego and Jakarta hubs or submit a local demo inquiry.", ""),
    ]
    for slug, nav_key, title, kicker, lead, theme in subpages:
        custom = ABOUT_BODY if slug == "about" else ""
        html = build_subpage(slug, nav_key, title, kicker, lead, theme, custom)
        with open(os.path.join(DEV, "pages", f"{slug}.html"), "w", encoding="utf-8") as f:
            f.write(html)
        with open(os.path.join(ROOT, "pages", f"{slug}.html"), "w", encoding="utf-8") as f:
            f.write(minify_html(html))

    # Clean 404.html fallback for static hosts (GitHub Pages friendly)
    not_found_html = (
        '<!doctype html><html lang="en"><head><meta charset="UTF-8" />'
        '<meta name="viewport" content="width=device-width,initial-scale=1.0" />'
        '<title>Redirecting — ZMASH</title>'
        '<link rel="icon" type="image/svg+xml" href="./assets/brand/favicon.svg" />'
        '<meta http-equiv="refresh" content="0;url=./index.html" />'
        '<script>location.replace("./index.html");</script>'
        '</head><body><a href="./index.html">Return to ZMASH Home</a></body></html>'
    )
    with open(os.path.join(ROOT, "404.html"), "w", encoding="utf-8") as f:
        f.write(not_found_html)

    print(f"Generated {len(subpages) + 1} HTML pages + 404.html (dev/ + minified root/pages/).")

if __name__ == "__main__":
    main()
