import { useState, useEffect } from 'react';
import API_URL from '../../config';
import SwitchToCopilotModal from '../../components/SwitchToCopilotModal';
import './BillingBills.css';

export default function BillingBills() {
  const [activeTab, setActiveTab] = useState('Invoices');
  const [myInvoices, setMyInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copilotModalOpen, setCopilotModalOpen] = useState(false);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotMessage, setCopilotMessage] = useState('');

  const handleSwitchToCopilot = async (invoiceId) => {
    if (copilotLoading) return;
    setCopilotModalOpen(true);
    setCopilotLoading(true);
    setCopilotMessage('');

    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;

    try {
      if (token) {
        await fetch(`${API_URL}/api/billing/request-copilot`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            source: 'Bills & payments',
            reference: invoiceId ? `Invoice ${invoiceId}` : 'Bills & payments',
          }),
        });
      }
    } catch (err) {
      console.error('Switch to Copilot request error:', err);
    } finally {
      setTimeout(() => {
        setCopilotLoading(false);
        setCopilotMessage(
          'Your request has been sent. It will take several hours to reflect.'
        );
      }, 1400);
    }
  };

  useEffect(() => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth'));
    const token = auth?.token;

    fetch(`${API_URL}/api/invoices`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setMyInvoices(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching invoices:', err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="bills-container">
      <div className="bills-breadcrumb">
        Home &gt; <span>Bills & payments</span>
      </div>

      <div className="bills-header">
        <h1 className="bills-title">Bills & payments</h1>
        <a href="#" className="bills-learn-more">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          Learn more about the new billing experience
        </a>
      </div>

      <div className="bills-tabs">
        {['Invoices', 'Payment methods'].map(tab => (
          <div
            key={tab}
            className={`bills-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </div>
        ))}
      </div>

      <div className="bills-intro">
        <p>Invoices provide a summary of your charges and instructions to make payments. Some are generated within 24 hours of buying an individual item, others are generated at the end of the billing period and include all items from that billing period. <a href="#">Learn more about invoices</a></p>
      </div>

      <div className="bills-account">
        <div className="bills-acc-title">Billing account view</div>
        <div className="bills-acc-details">
          Invoices connected to <a href="#" className="bills-acc-link">Halal Food Foundation <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ verticalAlign: '-2px' }}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg></a>
        </div>
        {/* <a href="#" className="bills-acc-link">Change billing account</a> */}
      </div>

      <div
        className="bills-action-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            maxWidth: 680,
            padding: '10px 14px',
            background: '#eff6fc',
            borderLeft: '3px solid #0f6cbd',
            borderRadius: 4,
            fontSize: 13,
            lineHeight: 1.5,
            color: '#201f1e',
          }}
        >
          <div>
            You can now switch back to your Non-Profit Account and enjoy unlimited services, greater flexibility and all the benefits of our non-profit package.
          </div>
          <div style={{ marginTop: 4, fontWeight: 600, color: '#0f6cbd' }}>
            Switch back today and enjoy the benefits!
          </div>
        </div>

        <button className="bills-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          Help me understand this table
        </button>
      </div>

      <div className="bills-table-container">
        <table className="bills-table">
          <thead>
            <tr>
              <th>Id <span style={{ fontSize: 10 }}>↓</span></th>
              <th>Invoice date (UTC)</th>
              <th>Total amount</th>
              <th>Status</th>
              <th>Pay</th>
              <th>Download PDF</th>
              <th>Billing account</th>
              <th>Billing profile</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" style={{ textAlign: 'center', padding: 24 }}>Loading invoices...</td></tr>
            ) : myInvoices.map(inv => (
              <tr key={inv.id}>
                <td>
                  <div className="bills-id-col">
                    {inv.id}
                    <span className="bills-dots">⋮</span>
                  </div>
                </td>
                <td>{inv.date}</td>
                <td>{inv.amount}</td>
                <td
                  style={{
                    color:
                      inv.status === 'Deactivate'
                        ? '#a4262c'
                        : inv.status === 'Refund pending'
                          ? '#d83b01'
                          : 'inherit',
                    fontWeight:
                      inv.status === 'Deactivate' || inv.status === 'Refund pending' ? '600' : '400',
                  }}
                >
                  {inv.status}
                </td>
                <td
                  style={{
                    color: inv.pay === 'Refund pending' ? '#d83b01' : 'inherit',
                    fontWeight: inv.pay === 'Refund pending' ? '600' : '400',
                  }}
                >
                  <div>{inv.pay}</div>
                  {inv.pay === 'Refund pending' && (
                    <button
                      type="button"
                      onClick={() => handleSwitchToCopilot(inv.id)}
                      style={{
                        marginTop: 6,
                        padding: '4px 10px',
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#ffffff',
                        background: '#0f6cbd',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      Switch to Copilot
                    </button>
                  )}
                </td>
                <td>
                  <a
                    href={`${API_URL}/invoice/${inv.pdf}`}
                    download={`Invoice_${inv.id}.pdf`}
                    style={{ color: 'var(--ms-blue)', textDecoration: 'none' }}
                  >
                    Download invoice
                  </a>
                </td>
                <td>{inv.account}</td>
                <td>{inv.billin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SwitchToCopilotModal
        isOpen={copilotModalOpen}
        loading={copilotLoading}
        message={copilotMessage}
        onClose={() => setCopilotModalOpen(false)}
      />
    </div>
  );
}
