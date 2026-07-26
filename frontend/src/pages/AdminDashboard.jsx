import React, { useEffect, useState } from "react";
import toast from 'react-hot-toast';
import API from "../services/api";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("movies");
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [shows, setShows] = useState([]);
  const [cities, setCities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [editUserData, setEditUserData] = useState({ name: "", email: "", password: "", role: "" });
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [newMovie, setNewMovie] = useState({ title: "", description: "", duration: "", genre: "", imdbRating: "", poster: null });
  const [newTheater, setNewTheater] = useState({ name: "", address: "", city_id: "" });
  const [newShow, setNewShow] = useState({ movie_id: "", theater_id: "", show_time: "", screen: "Screen 1", balconyPrice: "", middlePrice: "", frontPrice: "" });
  const [newCity, setNewCity] = useState("");

  useEffect(() => {
    fetchData();
    setEditingId(null);
    resetForms();
  }, [activeTab]);

  const resetForms = () => {
    setNewMovie({ title: "", description: "", duration: "", genre: "", imdbRating: "", poster: null });
    setNewTheater({ name: "", address: "", city_id: "" });
    setNewShow({ movie_id: "", theater_id: "", show_time: "", screen: "Screen 1", balconyPrice: "", middlePrice: "", frontPrice: "" });
    setNewCity("");
    setEditUserData({ name: "", email: "", password: "", role: "" });
  };

  const fetchData = async () => {
    try {
      if (activeTab === "movies") {
        const { data } = await API.get("/movies");
        setMovies(data);
      } else if (activeTab === "theaters") {
        const { data: c } = await API.get("/movies/admin/cities");
        const { data: t } = await API.get("/movies/admin/theaters");
        setCities(c);
        setTheaters(t);
      } else if (activeTab === "shows") {
        const { data: m } = await API.get("/movies");
        const { data: t } = await API.get("/movies/admin/theaters");
        const { data: s } = await API.get("/movies/admin/shows");
        setMovies(m);
        setTheaters(t);
        setShows(s);
      } else if (activeTab === "cities") {
        const { data } = await API.get("/movies/admin/cities");
        setCities(data);
      } else if (activeTab === "bookings") {
        const { data } = await API.get("/booking/all");
        setBookings(data);
      } else if (activeTab === "users") {
        const { data } = await API.get("/auth/users");
        setUsers(data);
      }
    } catch (err) { console.error(err); }
  };

  const addItem = async (type) => {
    try {
      if (type === "movie") {
        const formData = new FormData();
        formData.append("title", newMovie.title);
        formData.append("description", newMovie.description);
        formData.append("duration", newMovie.duration);
        formData.append("genre", newMovie.genre);
        if (newMovie.imdbRating) formData.append("imdbRating", newMovie.imdbRating);
        if (newMovie.poster) formData.append("poster", newMovie.poster);
        
        if (editingId) await API.put(`/movies/admin/movies/${editingId}`, formData);
        else await API.post("/movies/admin/movies", formData);
      }
      
      if (type === "theater") {
        if (!newTheater.city_id) return toast.error("Please select a city!");
        if (editingId) await API.put(`/movies/admin/theaters/${editingId}`, newTheater);
        else await API.post("/movies/admin/theaters", newTheater);
      }
      
      if (type === "show") {
        // Validate all required show fields before submitting
        if (!newShow.movie_id || !newShow.theater_id || !newShow.show_time || !newShow.screen || newShow.balconyPrice === "" || newShow.middlePrice === "" || newShow.frontPrice === "") {
          return toast.error("Please fill out all show details (movie, theater, time, screen, and all price fields).");
        }
        console.log('Submitting new show payload:', newShow);
        const payload = { ...newShow, balconyPrice: Number(newShow.balconyPrice), middlePrice: Number(newShow.middlePrice), frontPrice: Number(newShow.frontPrice) };
        console.log('Payload after conversion:', payload);
        if (editingId) await API.put(`/movies/admin/shows/${editingId}`, payload);
        else await API.post("/movies/admin/shows", payload);
      }
      
      if (type === "city") {
        if (editingId) await API.put(`/movies/admin/cities/${editingId}`, { name: newCity });
        else await API.post("/movies/admin/cities", { name: newCity });
      }

      if (type === "user") {
        if (editingId) {
          const payload = { ...editUserData };
          if (!payload.password) delete payload.password;

          await API.put(`/auth/users/${editingId}`, payload);
        } else {
          await API.post(`/auth/signup`, editUserData);
        }
      }
      
      fetchData();
      toast.success(`${type.toUpperCase()} saved successfully!`);
      setEditingId(null);
      resetForms();
    } catch (err) { 
      console.error(err);
      toast.error("Error saving data. Check all fields."); 
    }
  };

  const deleteItem = async (type, id) => {
    const loadingToast = toast.loading(`Deleting ${type}...`);
    try {
      if (type === "movie") await API.delete(`/movies/admin/movies/${id}`);
      if (type === "theater") await API.delete(`/movies/admin/theaters/${id}`);
      if (type === "show") await API.delete(`/movies/admin/shows/${id}`);
      if (type === "city") await API.delete(`/movies/admin/cities/${id}`);
      if (type === "user") await API.delete(`/auth/users/${id}`);
      toast.success(`${type.toUpperCase()} deleted.`, { id: loadingToast });
      fetchData();
    } catch (err) {
      toast.error(`Delete ${type} failed.`, { id: loadingToast });
    }
  };

  const toggleUserRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await API.put(`/auth/users/${user.id}/role`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      fetchData();
    } catch (err) {
      console.error('Toggle role error:', err.response?.status, err.response?.data);
      toast.error(`Role update failed: ${err.response?.data?.message || err.message}`);
    }
  };


  const startEdit = (type, item) => {
    setEditingId(item.id);
    if (type === "movie") setNewMovie({ ...item, imdbRating: item.imdbRating ?? "", poster: null });
    if (type === "theater") setNewTheater({ name: item.name, address: item.address, city_id: item.city_id });
    if (type === "city") setNewCity(item.name);
    if (type === "show") {
      const d = new Date(item.show_time);
      const dateStr = d.toISOString().slice(0, 16);
      setNewShow({ movie_id: item.movie_id, theater_id: item.theater_id, show_time: dateStr, screen: item.screen, balconyPrice: item.balconyPrice, middlePrice: item.middlePrice, frontPrice: item.frontPrice });
    }
    if (type === "user") {
      setEditUserData({ name: item.name, email: item.email, password: "", role: item.role });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const inputClass = "form-control bg-dark text-white border-secondary border-opacity-25 py-2";
  const selectClass = "form-select bg-dark text-white border-secondary border-opacity-25 py-2";

  return (
    <div className="animate-fade-in pb-5">
      <div className="glass-morphism p-4 mb-5 border-0">
        <h1 className="fw-bold mb-1">Admin <span className="text-danger">Dashboard</span></h1>
        <p className="text-muted small mb-0">Management Hub for Movies, Theaters, and Bookings</p>
      </div>

      <div className="overflow-auto pb-2 mb-4">
        <div className="d-flex gap-2 min-width-fit-content">
          {["movies", "cities", "theaters", "shows", "bookings", "users"].map(tab => (
            <button 
              key={tab}
              className={`btn rounded-pill px-4 fw-bold transition-all ${activeTab === tab ? 'btn-danger shadow-lg' : 'btn-outline-secondary text-white border-opacity-25'}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="row g-4">
        {activeTab !== "bookings" && activeTab !== "users" && (
          <div className="col-lg-5 col-xl-4">
            <div className="glass-morphism p-4 border-0 sticky-top" style={{ top: '100px', zIndex: 10 }}>
              <h5 className="fw-bold mb-4">{editingId ? `Update ${activeTab.slice(0, -1)}` : `Add ${activeTab.slice(0, -1)}`}</h5>
              
              {activeTab === "movies" && (
                <div className="d-grid gap-3">
                  <label className="form-label text-white">Title</label>
                  <input type="text" className={inputClass} placeholder="Movie Title" value={newMovie.title} onChange={e => setNewMovie({...newMovie, title: e.target.value})} />
                  <label className="form-label text-white">Genre</label>
                  <input type="text" className={inputClass} placeholder="Genre" value={newMovie.genre} onChange={e => setNewMovie({...newMovie, genre: e.target.value})} />
                  <label className="form-label text-white">Description</label>
                  <textarea className={inputClass} rows="3" placeholder="Description" value={newMovie.description} onChange={e => setNewMovie({...newMovie, description: e.target.value})} />
                  <label className="form-label text-white">Duration (min)</label>
                  <input type="number" className={inputClass} placeholder="Duration (min)" value={newMovie.duration} onChange={e => setNewMovie({...newMovie, duration: e.target.value})} />
                  <label className="form-label text-white">IMDb Rating <span className="text-muted small">(0–10)</span></label>
                  <input type="number" step="0.1" min="0" max="10" className={inputClass} placeholder="e.g. 8.5" value={newMovie.imdbRating} onChange={e => setNewMovie({...newMovie, imdbRating: e.target.value})} />
                  <label className="form-label text-white">Poster Image</label>
                  <div className="bg-dark p-2 rounded border border-secondary border-opacity-25">
                    <input type="file" className="form-control form-control-sm bg-transparent border-0 text-white" onChange={e => setNewMovie({...newMovie, poster: e.target.files[0]})} />
                  </div>
                  <button className="btn btn-premium w-100" onClick={() => addItem("movie")}>{editingId ? "Update Movie" : "Save Movie"}</button>
                </div>
              )}

              {activeTab === "cities" && (
                <div className="d-grid gap-3">
                  <label className="form-label text-white">City Name</label>
                  <input type="text" className={inputClass} placeholder="City Name" value={newCity} onChange={e => setNewCity(e.target.value)} />
                  <button className="btn btn-premium w-100" onClick={() => addItem("city")}>{editingId ? "Update City" : "Save City"}</button>
                </div>
              )}

              {activeTab === "theaters" && (
                <div className="d-grid gap-3">
                  <label className="form-label text-white">Theater Name</label>
                  <input type="text" className={inputClass} placeholder="Theater Name" value={newTheater.name} onChange={e => setNewTheater({...newTheater, name: e.target.value})} />
                  <label className="form-label text-white">City</label>
                  <select className={selectClass} value={newTheater.city_id} onChange={e => setNewTheater({...newTheater, city_id: e.target.value})}>
                    <option value="">Select City</option>
                    {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <label className="form-label text-white">Address</label>
                  <input type="text" className={inputClass} placeholder="Address" value={newTheater.address} onChange={e => setNewTheater({...newTheater, address: e.target.value})} />
                  <button className="btn btn-premium w-100" onClick={() => addItem("theater")}>{editingId ? "Update Theater" : "Save Theater"}</button>
                </div>
              )}

              {activeTab === "shows" && (
                <div className="d-grid gap-3">
                  <label className="form-label text-white">Movie</label>
                  <select className={selectClass} value={newShow.movie_id} onChange={e => setNewShow({...newShow, movie_id: e.target.value})}>
                    <option value="">Select Movie</option>
                    {movies.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                  </select>
                  <label className="form-label text-white">Theater</label>
                  <select className={selectClass} value={newShow.theater_id} onChange={e => setNewShow({...newShow, theater_id: e.target.value})}>
                    <option value="">Select Theater</option>
                    {theaters.map(t => <option key={t.id} value={t.id}>{t.name} ({t.city})</option>)}
                  </select>
                  <label className="form-label text-white">Show Time</label>
                  <input type="datetime-local" className={inputClass} value={newShow.show_time} onChange={e => setNewShow({...newShow, show_time: e.target.value})} />

                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label text-white">Balcony Price</label>
                      <input
                        type="number"
                        className={inputClass}
                        placeholder="₹ Balcony"
                        value={newShow.balconyPrice}
                        onChange={e =>
                          setNewShow({
                            ...newShow,
                            balconyPrice: e.target.value
                          })
                        }
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label text-white">Middle Price</label>
                      <input
                        type="number"
                        className={inputClass}
                        placeholder="₹ Middle"
                        value={newShow.middlePrice}
                        onChange={e =>
                          setNewShow({
                            ...newShow,
                            middlePrice: e.target.value
                          })
                        }
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label text-white">Front Price</label>
                      <input
                        type="number"
                        className={inputClass}
                        placeholder="₹ Front"
                        value={newShow.frontPrice}
                        onChange={e =>
                          setNewShow({
                            ...newShow,
                            frontPrice: e.target.value
                          })
                        }
                      />
                    </div>
                  </div>

                  <label className="form-label text-white mt-3">Screen Name</label>
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Screen 1"
                    value={newShow.screen}
                    onChange={e =>
                      setNewShow({
                        ...newShow,
                        screen: e.target.value
                      })
                    }
                  />

                  <button className="btn btn-premium w-100" onClick={() => addItem("show")}>{editingId ? "Update Show" : "Save Show"}</button>
                </div>
              )}

              {activeTab === "users" && (
                <div className="d-grid gap-3">
                  {/* User management section: toggle role or delete users */}
                  <p className="text-muted">User management: toggle role or delete users.</p>
                </div>
              )}
              
              {editingId && (
                <button className="btn btn-link text-muted small w-100 mt-2" onClick={() => {setEditingId(null); resetForms();}}>Cancel Editing</button>
              )}
            </div>
          </div>
        )}

        {/* Data List Section */}
        <div className={activeTab === "bookings" || activeTab === "users" ? "col-12" : "col-lg-7 col-xl-8"}>

          {/* Users: modern stats header */}
          {activeTab === "users" && (
            <div className="row g-3 mb-4">
              <div className="col-4">
                <div className="glass-morphism p-3 border-0 text-center" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(99,102,241,0.06) 100%)', borderLeft: '3px solid #6366f1' }}>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#818cf8', lineHeight: 1 }}>{users.length}</div>
                  <div className="text-muted small mt-1" style={{ letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '0.7rem' }}>Total Users</div>
                </div>
              </div>
              <div className="col-4">
                <div className="glass-morphism p-3 border-0 text-center" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.18) 0%, rgba(239,68,68,0.06) 100%)', borderLeft: '3px solid #ef4444' }}>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f87171', lineHeight: 1 }}>{users.filter(u => u.role === 'admin').length}</div>
                  <div className="text-muted small mt-1" style={{ letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '0.7rem' }}>Admins</div>
                </div>
              </div>
              <div className="col-4">
                <div className="glass-morphism p-3 border-0 text-center" style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.18) 0%, rgba(34,197,94,0.06) 100%)', borderLeft: '3px solid #22c55e' }}>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4ade80', lineHeight: 1 }}>{users.filter(u => u.role !== 'admin').length}</div>
                  <div className="text-muted small mt-1" style={{ letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '0.7rem' }}>Members</div>
                </div>
              </div>
            </div>
          )}

          <div className="glass-morphism overflow-hidden border-0">
            <table className="table table-dark table-hover mb-0 align-middle">
              <thead className="bg-secondary bg-opacity-25">
                <tr className="small text-muted text-uppercase tracking-widest">
                  {activeTab === "movies" && <>
                      <th className="ps-4">Poster</th>
                      <th>Title</th>
                      <th>Genre</th>
                      <th>Dur</th>
                      <th className="text-end pe-4">Action</th>
                    </>}
                  {activeTab === "cities" && <><th className="ps-4">City</th><th className="text-end pe-4">Action</th></>}
                  {activeTab === "theaters" && <><th className="ps-4">Theater</th><th>City</th><th className="text-end pe-4">Action</th></>}
                  {activeTab === "shows" && <><th className="ps-4">Show</th><th>Details</th><th className="text-end pe-4">Action</th></>}
                  {activeTab === "bookings" && <><th className="ps-4">User</th><th>Movie/Theater</th><th>Seat</th><th className="text-end pe-4">Amount</th></>}
                  {activeTab === "users" && <><th className="ps-4">Name / Email</th><th>Role</th><th className="text-end pe-4">Action</th></>}
                </tr>
              </thead>
              <tbody className="border-0">
                {activeTab === "movies" && movies.map(m => (
                  <tr key={m.id}>
                    <td><img src={m.poster} alt={m.title} className="movie-poster" style={{width: "50px"}} /></td>
                    <td className="ps-4 fw-bold">{m.title}</td>
                    <td><span className="badge bg-secondary bg-opacity-25">{m.genre}</span></td>
                    <td>{m.duration}m</td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-outline-primary me-2 border-0" onClick={() => startEdit("movie", m)}><i className="bi bi-pencil"></i></button>
                      <button className="btn btn-sm btn-outline-danger border-0" onClick={() => deleteItem("movie", m.id)}><i className="bi bi-trash"></i></button>
                    </td>
                  </tr>
                ))}
                {activeTab === "cities" && cities.map(c => (
                  <tr key={c.id}>
                    <td className="ps-4 fw-bold">{c.name}</td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-outline-primary me-2 border-0" onClick={() => startEdit("city", c)}><i className="bi bi-pencil"></i></button>
                      <button className="btn btn-sm btn-outline-danger border-0" onClick={() => deleteItem("city", c.id)}><i className="bi bi-trash"></i></button>
                    </td>
                  </tr>
                ))}
                {activeTab === "theaters" && theaters.map(t => (
                  <tr key={t.id}>
                    <td className="ps-4 fw-bold">{t.name}</td>
                    <td>{t.city}</td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-outline-primary me-2 border-0" onClick={() => startEdit("theater", t)}><i className="bi bi-pencil"></i></button>
                      <button className="btn btn-sm btn-outline-danger border-0" onClick={() => deleteItem("theater", t.id)}><i className="bi bi-trash"></i></button>
                    </td>
                  </tr>
                ))}
                {activeTab === "shows" && shows.map(s => (
                  <tr key={s.id}>
                    <td className="ps-4">
                      <div className="fw-bold">{s.movie_title || "Unknown Movie"}</div>
                      <small className="text-muted">{new Date(s.show_time).toLocaleString()}</small>
                    </td>
                    <td>
                      <div className="fw-bold">{s.theater_name || "Unknown Theater"}</div>
                    </td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-outline-primary me-2 border-0" onClick={() => startEdit("show", s)}><i className="bi bi-pencil"></i></button>
                      <button className="btn btn-sm btn-outline-danger border-0" onClick={() => deleteItem("show", s.id)}><i className="bi bi-trash"></i></button>
                    </td>
                  </tr>
                ))}
                {activeTab === "bookings" && bookings.map(b => (
                  <tr key={b.id}>
                    <td className="ps-4">
                      <div className="fw-bold">{b.user_name}</div>
                      <small className="text-muted">ID: #{b.user_id}</small>
                    </td>
                    <td>
                      <div className="fw-bold">{b.movie_title}</div>
                      <small className="text-muted">{b.theater_name}</small>
                    </td>
                    <td><span className="badge bg-info bg-opacity-25 text-info">{b.seat_number}</span></td>
                    <td className="text-end pe-4 fw-bold text-success">₹{b.amount}</td>
                  </tr>
                ))}
                {activeTab === "users" && users.map(u => (
                  <tr key={u.id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        {/* Avatar with initials */}
                        <div style={{
                          width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                          background: u.role === 'admin'
                            ? 'linear-gradient(135deg, #ef4444, #b91c1c)'
                            : 'linear-gradient(135deg, #6366f1, #4338ca)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: '0.85rem', color: '#fff', letterSpacing: 1
                        }}>
                          {u.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <div className="fw-semibold" style={{ fontSize: '0.95rem' }}>{u.name}</div>
                          <small className="text-muted" style={{ fontSize: '0.78rem' }}>{u.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '3px 12px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700,
                        letterSpacing: '0.08em', textTransform: 'uppercase',
                        background: u.role === 'admin' ? 'rgba(239,68,68,0.18)' : 'rgba(99,102,241,0.18)',
                        color: u.role === 'admin' ? '#f87171' : '#818cf8',
                        border: `1px solid ${u.role === 'admin' ? 'rgba(239,68,68,0.4)' : 'rgba(99,102,241,0.4)'}`
                      }}>
                        <span style={{
                          width: 6, height: 6, borderRadius: '50%',
                          background: u.role === 'admin' ? '#f87171' : '#818cf8',
                          display: 'inline-block'
                        }} />
                        {u.role}
                      </span>
                    </td>
                    <td className="text-end pe-4">
                      <button
                        className="btn btn-sm me-2 border-0 fw-semibold"
                        style={{
                          background: 'rgba(234,179,8,0.12)',
                          color: '#facc15',
                          borderRadius: 8,
                          fontSize: '0.78rem',
                          padding: '5px 14px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(234,179,8,0.25)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(234,179,8,0.12)'}
                        onClick={() => toggleUserRole(u)}
                      >
                        <i className="bi bi-arrow-left-right me-1" />
                        Switch Role
                      </button>
                      <button
                        className="btn btn-sm border-0"
                        style={{
                          background: 'rgba(239,68,68,0.12)',
                          color: '#f87171',
                          borderRadius: 8,
                          padding: '5px 10px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.28)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.12)'}
                        onClick={() => deleteItem("user", u.id)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {((activeTab === "bookings" && bookings.length === 0) || (activeTab === "users" && users.length === 0) || (activeTab === "shows" && shows.length === 0)) && (
               <div className="p-5 text-center text-muted">No records found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;