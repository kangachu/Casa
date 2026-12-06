import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, CheckCircle2, Clock, Edit3, Home, LoaderCircle,
  MapPin, Plus, ShieldCheck, Trash2, X, ArrowRight, BedDouble
} from 'lucide-react';

const API = 'http://localhost:3000/api';

export type DashboardListing = {
  id: string;
  title: string;
  description: string;
  town: string;
  estate: string;
  address?: string;
  propertyType: string;
  bedrooms: number;
  monthlyRent: number;
  distanceToTown?: number;
  security: string[];
  amenities: string[];
  imageUrl?: string;
  contactName: string;
  contactPhone: string;
  available: boolean;
  createdAt?: string;
};

type DashboardProps = {
  token: string;
  user: { fullName: string; email: string } | null;
  onOpenLogin: () => void;
  onOpenCreate: () => void;
  onPublicRefresh: () => void;
  refreshSignal: number;
};

export function DashboardPage({
  token,
  user,
  onOpenLogin,
  onOpenCreate,
  onPublicRefresh,
  refreshSignal,
}: DashboardProps) {
  const [mine, setMine] = useState<DashboardListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBusyId, setActionBusyId] = useState('');
  const [editing, setEditing] = useState<DashboardListing | null>(null);
  const [toast, setToast] = useState('');

  async function loadMine() {
    if (!token) {
      setMine([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/listings/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        throw new Error('Your session has expired. Please log in again.');
      }
      if (!res.ok) {
        throw new Error('Could not load your listings right now.');
      }
      const data = await res.json();
      setMine(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch listings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMine();
  }, [token, refreshSignal]);

  const stats = useMemo(() => {
    const total = mine.length;
    const availableCount = mine.filter((item) => item.available).length;
    const occupiedCount = total - availableCount;
    const availableRentTotal = mine
      .filter((item) => item.available)
      .reduce((sum, item) => sum + Number(item.monthlyRent || 0), 0);
    return { total, availableCount, occupiedCount, availableRentTotal };
  }, [mine]);

  async function toggleAvailability(listing: DashboardListing) {
    setActionBusyId(listing.id);
    setError('');
    try {
      const res = await fetch(`${API}/listings/${listing.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ available: !listing.available }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'Could not update availability.');
      }
      setToast(
        !listing.available
          ? `"${listing.title}" marked as Available.`
          : `"${listing.title}" marked as Occupied.`
      );
      await loadMine();
      onPublicRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setActionBusyId('');
    }
  }

  async function deleteListing(listing: DashboardListing) {
    const confirmed = window.confirm(
      `Delete "${listing.title}" in ${listing.estate}, ${listing.town}? This cannot be undone.`
    );
    if (!confirmed) return;

    setActionBusyId(listing.id);
    setError('');
    try {
      const res = await fetch(`${API}/listings/${listing.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'Could not delete listing.');
      }
      setToast(`Deleted "${listing.title}".`);
      await loadMine();
      onPublicRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete listing.');
    } finally {
      setActionBusyId('');
    }
  }

  if (!token) {
    return (
      <main className="inner-page dashboard-page">
        <div className="dashboard-guard">
          <span className="eyebrow">LANDLORD WORKSPACE</span>
          <h1>Sign in to manage your properties.</h1>
          <p>
            Your landlord dashboard shows only your own published rentals,
            vacancy status, and monthly rent overview.
          </p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <button className="button-primary" onClick={onOpenLogin}>
              Log in to dashboard <ArrowRight size={16} />
            </button>
            <Link to="/explore" className="text-link">
              Browse public rentals
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="inner-page dashboard-page">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow">LANDLORD DASHBOARD</span>
          <h1>
            Welcome{user?.fullName ? `, ${user.fullName}` : ''}.
          </h1>
          <p>
            Manage your rental vacancies, update property details, and keep
            availability accurate for house-hunters.
          </p>
        </div>
        <button className="button-primary" onClick={onOpenCreate}>
          <Plus size={16} /> Add new property
        </button>
      </div>

      {toast && (
        <div className="dashboard-toast">
          <span>{toast}</span>
          <button onClick={() => setToast('')} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <div className="dashboard-error">
          <span>{error}</span>
          <button onClick={loadMine} className="text-link">
            Retry
          </button>
        </div>
      )}

      <section className="stats-grid" aria-label="Property statistics">
        <div className="stat-card">
          <span className="stat-label">TOTAL LISTINGS</span>
          <strong>{stats.total}</strong>
          <small>Properties in your portfolio</small>
        </div>
        <div className="stat-card">
          <span className="stat-label">AVAILABLE VACANCIES</span>
          <strong>{stats.availableCount}</strong>
          <small>Visible as ready to rent</small>
        </div>
        <div className="stat-card">
          <span className="stat-label">OCCUPIED UNITS</span>
          <strong>{stats.occupiedCount}</strong>
          <small>Currently taken</small>
        </div>
        <div className="stat-card stat-highlight">
          <span className="stat-label">AVAILABLE MONTHLY VALUE</span>
          <strong>KSh {stats.availableRentTotal.toLocaleString()}</strong>
          <small>Combined monthly rent of vacant units</small>
        </div>
      </section>

      <section className="dashboard-list-section">
        <div className="results-heading">
          <strong>Your published properties ({mine.length})</strong>
          <span>Changes update the public CASA catalogue immediately.</span>
        </div>

        {loading ? (
          <div className="loading">
            <LoaderCircle className="spin" /> Loading your properties...
          </div>
        ) : mine.length === 0 ? (
          <div className="empty">
            <Home />
            <h3>You haven't published any rentals yet.</h3>
            <p>
              Add your first property so renters searching your town can
              discover it without walking gate to gate.
            </p>
            <button className="button-primary" onClick={onOpenCreate}>
              <Plus size={16} /> Publish your first listing
            </button>
          </div>
        ) : (
          <div className="dashboard-cards">
            {mine.map((item) => {
              const busy = actionBusyId === item.id;
              return (
                <article key={item.id} className="dash-card">
                  <div className="dash-card-main">
                    <div className="dash-card-top">
                      <span
                        className={
                          item.available
                            ? 'status-pill status-available'
                            : 'status-pill status-occupied'
                        }
                      >
                        {item.available ? (
                          <>
                            <CheckCircle2 size={13} /> Available
                          </>
                        ) : (
                          <>
                            <Clock size={13} /> Occupied
                          </>
                        )}
                      </span>
                      <span className="dash-location">
                        <MapPin size={13} /> {item.estate}, {item.town}
                      </span>
                    </div>

                    <h3>{item.title}</h3>
                    <p className="dash-desc">{item.description}</p>

                    <div className="dash-meta">
                      <span>
                        <Building2 size={14} /> {item.propertyType}
                      </span>
                      <span>
                        <BedDouble size={14} /> {item.bedrooms}{' '}
                        {item.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
                      </span>
                      <span>
                        <strong>
                          KSh {Number(item.monthlyRent).toLocaleString()}
                        </strong>{' '}
                        / month
                      </span>
                      {item.security?.length > 0 && (
                        <span>
                          <ShieldCheck size={14} />{' '}
                          {item.security.slice(0, 2).join(', ')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="dash-card-actions">
                    <button
                      type="button"
                      className="dash-btn dash-btn-toggle"
                      disabled={busy}
                      onClick={() => toggleAvailability(item)}
                    >
                      {item.available ? 'Mark occupied' : 'Mark available'}
                    </button>
                    <button
                      type="button"
                      className="dash-btn dash-btn-edit"
                      disabled={busy}
                      onClick={() => setEditing(item)}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="dash-btn dash-btn-delete"
                      disabled={busy}
                      onClick={() => deleteListing(item)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {editing && (
        <EditListingModal
          listing={editing}
          token={token}
          close={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            setToast(`Updated "${editing.title}".`);
            await loadMine();
            onPublicRefresh();
          }}
        />
      )}
    </main>
  );
}

function EditListingModal({
  listing,
  token,
  close,
  onSaved,
}: {
  listing: DashboardListing;
  token: string;
  close: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    title: listing.title || '',
    description: listing.description || '',
    town: listing.town || '',
    estate: listing.estate || '',
    address: listing.address || '',
    propertyType: listing.propertyType || 'Apartment',
    bedrooms: listing.bedrooms ?? 1,
    monthlyRent: String(listing.monthlyRent ?? ''),
    distanceToTown:
      listing.distanceToTown != null ? String(listing.distanceToTown) : '',
    security: (listing.security || []).join(', '),
    amenities: (listing.amenities || []).join(', '),
    imageUrl: listing.imageUrl || '',
    contactName: listing.contactName || '',
    contactPhone: listing.contactPhone || '',
    available: listing.available,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      town: form.town.trim(),
      estate: form.estate.trim(),
      ...(form.address.trim() ? { address: form.address.trim() } : {}),
      propertyType: form.propertyType,
      bedrooms: Number(form.bedrooms),
      monthlyRent: Number(form.monthlyRent),
      ...(form.distanceToTown !== ''
        ? { distanceToTown: Number(form.distanceToTown) }
        : {}),
      security: form.security
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      amenities: form.amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      ...(form.imageUrl.trim() ? { imageUrl: form.imageUrl.trim() } : {}),
      contactName: form.contactName.trim(),
      contactPhone: form.contactPhone.trim(),
      available: form.available,
    };

    try {
      const res = await fetch(`${API}/listings/${listing.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'Could not save changes.');
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <section className="listing-modal" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={close} aria-label="Close">
          <X />
        </button>
        <span className="eyebrow">UPDATE RENTAL DETAILS</span>
        <h2>Edit property.</h2>
        <p className="form-intro">
          Keep rent, availability, and security details up to date.
        </p>
        <form onSubmit={submit}>
          <label>
            Listing title
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label>
            Description
            <textarea
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </label>
          <div className="form-row">
            <label>
              Town
              <input
                required
                value={form.town}
                onChange={(e) => setForm({ ...form, town: e.target.value })}
              />
            </label>
            <label>
              Estate
              <input
                required
                value={form.estate}
                onChange={(e) => setForm({ ...form, estate: e.target.value })}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Property type
              <select
                value={form.propertyType}
                onChange={(e) =>
                  setForm({ ...form, propertyType: e.target.value })
                }
              >
                <option>Apartment</option>
                <option>Single room</option>
                <option>Bedsitter</option>
                <option>Studio</option>
                <option>Maisonette</option>
                <option>House</option>
              </select>
            </label>
            <label>
              Bedrooms
              <input
                type="number"
                min="0"
                required
                value={form.bedrooms}
                onChange={(e) =>
                  setForm({ ...form, bedrooms: Number(e.target.value) })
                }
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Monthly rent (KSh)
              <input
                type="number"
                min="1"
                required
                value={form.monthlyRent}
                onChange={(e) =>
                  setForm({ ...form, monthlyRent: e.target.value })
                }
              />
            </label>
            <label>
              Distance to town (km)
              <input
                type="number"
                min="0"
                step=".1"
                value={form.distanceToTown}
                onChange={(e) =>
                  setForm({ ...form, distanceToTown: e.target.value })
                }
              />
            </label>
          </div>
          <label>
            Availability status
            <select
              value={form.available ? 'true' : 'false'}
              onChange={(e) =>
                setForm({ ...form, available: e.target.value === 'true' })
              }
            >
              <option value="true">Available</option>
              <option value="false">Occupied</option>
            </select>
          </label>
          <label>
            Security features (comma separated)
            <input
              value={form.security}
              onChange={(e) => setForm({ ...form, security: e.target.value })}
            />
          </label>
          <label>
            Amenities (comma separated)
            <input
              value={form.amenities}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
            />
          </label>
          <label>
            Image URL (optional)
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
          </label>
          <div className="form-row">
            <label>
              Contact name
              <input
                required
                value={form.contactName}
                onChange={(e) =>
                  setForm({ ...form, contactName: e.target.value })
                }
              />
            </label>
            <label>
              Phone number
              <input
                required
                value={form.contactPhone}
                onChange={(e) =>
                  setForm({ ...form, contactPhone: e.target.value })
                }
              />
            </label>
          </div>
          {error && <p className="form-error">{error}</p>}
          <button
            className="button-primary full-button"
            disabled={saving}
            type="submit"
          >
            {saving ? 'Saving changes...' : 'Save changes'}{' '}
            <ArrowRight size={17} />
          </button>
        </form>
      </section>
    </div>
  );
}
