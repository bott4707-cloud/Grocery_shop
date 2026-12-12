import type { AgreementAcceptance, AgreementDocument } from '../types';

export const INITIAL_AGREEMENTS: AgreementDocument[] = [
  {
    id: 'agr-cust-terms',
    type: 'Customer Terms and Conditions',
    version: 'v2.1 (Sample)',
    effectiveDate: '2026-10-01',
    lastUpdated: '2026-09-20',
    status: 'Active',
    applicableRoles: ['customer'],
    summary: 'Sample terms governing customer browsing, demo orders, delivery, and marketplace usage on LocalMart.',
    sections: [
      {
        heading: '1. Platform Scope (Sample Demo)',
        body: 'This document is a clearly labelled sample agreement for frontend prototype demonstration only. It does not constitute legal advice or a legally binding electronic signature.',
      },
      {
        heading: '2. Orders, Pricing & Fulfilment',
        body: 'Orders placed on LocalMart are fulfilled by independent neighborhood sellers, grocery hubs, or restaurant partners. Estimated delivery times shown in the interface are illustrative.',
      },
      {
        heading: '3. Future Backend Audit Requirements',
        body: 'In production, acceptance records will store the exact version accepted, user identity, authoritative server-side timestamp, cryptographic document hash, and consent method.',
      },
    ],
    consentStatement:
      'I have read the sample Customer Terms and Conditions (v2.1) and understand this is a frontend-only demonstration consent record.',
  },
  {
    id: 'agr-privacy',
    type: 'Privacy Policy',
    version: 'v1.4 (Sample)',
    effectiveDate: '2026-09-01',
    lastUpdated: '2026-08-25',
    status: 'Active',
    applicableRoles: ['customer', 'seller', 'restaurant', 'delivery'],
    summary: 'Sample disclosure explaining how demo data is stored in browser memory/localStorage and how future server-side audit logs will be protected.',
    sections: [
      {
        heading: '1. Demo Data Notice',
        body: 'Do not enter real personal, financial, or identity-document details in this frontend prototype. Demonstration state is stored locally in your browser.',
      },
      {
        heading: '2. Audit Trail Disclosure',
        body: 'When connected to a production backend, consent timestamps, IP/session metadata, and version hashes will be disclosed clearly prior to collection.',
      },
    ],
    consentStatement:
      'I acknowledge the sample Privacy Policy (v1.4) and privacy disclosures for demonstration usage.',
  },
  {
    id: 'agr-seller',
    type: 'Seller / Vendor Agreement',
    version: 'v3.0 (Sample)',
    effectiveDate: '2026-10-15',
    lastUpdated: '2026-10-05',
    status: 'Active',
    applicableRoles: ['seller'],
    summary: 'Sample onboarding terms for local retail sellers listing products, managing inventory, and fulfilling delivery or pickup orders.',
    sections: [
      {
        heading: '1. Catalogue Accuracy & Stock',
        body: 'Sellers agree to list accurate product titles, pricing in INR, stock quantities, and genuine product images.',
      },
      {
        heading: '2. Fulfilment & Pickup Verification',
        body: 'Sellers must process delivery orders promptly and verify customer pickup codes or delivery OTPs during handoff.',
      },
    ],
    consentStatement:
      'I confirm that I have reviewed the sample Seller / Vendor Agreement (v3.0) for demo onboarding.',
  },
  {
    id: 'agr-restaurant',
    type: 'Restaurant Partner Agreement',
    version: 'v2.0 (Sample)',
    effectiveDate: '2026-10-15',
    lastUpdated: '2026-10-02',
    status: 'Active',
    applicableRoles: ['restaurant'],
    summary: 'Sample terms for restaurant partners managing menus, veg/non-veg indicators, kitchen prep times, and food orders.',
    sections: [
      {
        heading: '1. Menu & Food Safety',
        body: 'Restaurant partners must maintain accurate veg/non-veg labels, allergen notes, and real-time dish availability.',
      },
      {
        heading: '2. Order Acceptance & Preparation',
        body: 'Incoming orders should be accepted or declined promptly and updated through Preparing, Ready for Pickup, and Completed.',
      },
    ],
    consentStatement:
      'I confirm that I have read the sample Restaurant Partner Agreement (v2.0) for prototype use.',
  },
  {
    id: 'agr-delivery',
    type: 'Delivery Partner Agreement',
    version: 'v1.8 (Sample)',
    effectiveDate: '2026-11-01',
    lastUpdated: '2026-10-22',
    status: 'Active',
    applicableRoles: ['delivery'],
    summary: 'Sample terms for delivery partners handling parcel pickups, hub transfers, doorstep OTP handoff, and failed delivery reporting.',
    sections: [
      {
        heading: '1. Parcel Care & Handoff',
        body: 'Delivery partners handle parcels from shop pickup to customer doorstep and verify the simulated 4-digit OTP before marking Delivered.',
      },
      {
        heading: '2. Simulated GPS & Safety',
        body: 'All map routes and ETA indicators in this prototype are simulated. No real GPS tracking or identity documents are collected here.',
      },
    ],
    consentStatement:
      'I acknowledge the sample Delivery Partner Agreement (v1.8) for this frontend demonstration.',
  },
  {
    id: 'agr-refund',
    type: 'Refund Policy',
    version: 'v1.2 (Sample)',
    effectiveDate: '2026-08-01',
    lastUpdated: '2026-07-20',
    status: 'Active',
    applicableRoles: ['customer', 'seller'],
    summary: 'Sample refund timelines and demo status workflow for cancelled or returned orders.',
    sections: [
      {
        heading: '1. Refund Eligibility',
        body: 'Eligible cancelled or returned orders display simulated refund status updates in My Orders and Notifications.',
      },
    ],
    consentStatement: 'I have read the sample Refund Policy (v1.2).',
  },
  {
    id: 'agr-return',
    type: 'Return Policy',
    version: 'v1.3 (Sample)',
    effectiveDate: '2026-08-15',
    lastUpdated: '2026-08-01',
    status: 'Active',
    applicableRoles: ['customer', 'seller'],
    summary: 'Sample 7-day return guidelines for non-perishable retail items and damaged deliveries.',
    sections: [
      {
        heading: '1. Return Window',
        body: 'Non-perishable retail items may be requested for return within 7 days via My Orders in this demo.',
      },
    ],
    consentStatement: 'I have read the sample Return Policy (v1.3).',
  },
  {
    id: 'agr-cancel',
    type: 'Cancellation Policy',
    version: 'v1.1 (Sample)',
    effectiveDate: '2026-08-01',
    lastUpdated: '2026-07-15',
    status: 'Active',
    applicableRoles: ['customer'],
    summary: 'Sample rules for cancelling orders prior to dispatch or kitchen preparation.',
    sections: [
      {
        heading: '1. Pre-Dispatch Cancellation',
        body: 'Orders in Pending or Confirmed state can be cancelled directly from My Orders.',
      },
    ],
    consentStatement: 'I have read the sample Cancellation Policy (v1.1).',
  },
  {
    id: 'agr-usage',
    type: 'Platform Usage Agreement',
    version: 'v1.5 (Sample)',
    effectiveDate: '2026-09-15',
    lastUpdated: '2026-09-01',
    status: 'Active',
    applicableRoles: ['customer', 'seller', 'restaurant', 'delivery', 'admin'],
    summary: 'Sample acceptable use guidelines across all LocalMart roles and dashboards.',
    sections: [
      {
        heading: '1. Acceptable Use',
        body: 'Users agree to use LocalMart responsibly and respect marketplace community standards.',
      },
    ],
    consentStatement: 'I have read the sample Platform Usage Agreement (v1.5).',
  },
  {
    id: 'agr-cust-terms-old',
    type: 'Customer Terms and Conditions',
    version: 'v1.0 (Superseded)',
    effectiveDate: '2025-01-01',
    lastUpdated: '2024-12-15',
    status: 'Superseded',
    applicableRoles: ['customer'],
    summary: 'Historical version superseded by v2.1 on 2026-10-01.',
    sections: [
      {
        heading: '1. Historical Archive',
        body: 'This superseded version is retained in the Agreement History for audit reference.',
      },
    ],
    consentStatement: 'Historical superseded version — no longer active for new consent.',
  },
];

export const INITIAL_ACCEPTANCES: AgreementAcceptance[] = [
  {
    id: 'acc-1',
    agreementId: 'agr-privacy',
    agreementTitle: 'Privacy Policy',
    version: 'v1.4 (Sample)',
    userId: 'cust-1',
    userName: 'Aarav Mehta',
    userRole: 'customer',
    acceptedAt: '2026-10-02T10:15:00',
    typedConfirmationName: 'Aarav Mehta',
    consentMethod: 'Demo Checkbox + Typed Name (Non-binding Prototype)',
  },
];
