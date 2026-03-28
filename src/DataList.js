// Full rewrite of DataList.js
import React, { useState, useEffect, useMemo } from 'react';
import datas from './cfg/datas.json';
import './App.css';

export const ETATS = {
    NOUVEAU: 'Nouveau',
    EN_COURS: 'En cours',
    REUSSI: 'Réussi',
    EN_ATTENTE: 'En attente',
    ABANDONNE: 'Abandonné',
};

export const ETAT_TERMINE = [
    ETATS.REUSSI,
    ETATS.ABANDONNE,
];

const getStatusColor = (status) => {
    switch (status) {
        case ETATS.REUSSI: return '#4CAF50';
        case ETATS.ABANDONNE: return '#F44336';
        case ETATS.EN_ATTENTE: return '#FF9800';
        case ETATS.NOUVEAU: return '#2196F3';
        case ETATS.EN_COURS: return '#9C27B0';
        default: return '#9E9E9E';
    }
};

function generateInitialData() {
    // support either french or english keys based on datas.json structure
    const rawTasks = (datas.taches || datas.tasks || []).map(task => {
        let etat = task.etat;
        // normalize states
        if (['Reussi', 'Réussi', 'Russi'].includes(etat)) etat = ETATS.REUSSI;
        if (['Abandon', 'Abandonné', 'Abandonn'].includes(etat)) etat = ETATS.ABANDONNE;
        if (['En cour', 'En cours'].includes(etat)) etat = ETATS.EN_COURS;
        
        return {
            ...task,
            etat: Object.values(ETATS).includes(etat) ? etat : ETATS.NOUVEAU,
            date_creation: task.date_creation || new Date().toISOString().split('T')[0],
            date_echeance: task.date_echeance || new Date().toISOString().split('T')[0],
        };
    });

    const rawCategories = datas.dossiers || datas.categories || [];
    const relations = datas.relations || [];

    const tasksWithFolders = rawTasks.map(task => {
        const taskFolderIds = relations.filter(r => r.tache === task.id).map(r => r.dossier || r.categorie);
        const taskFolders = rawCategories.filter(c => taskFolderIds.includes(c.id));
        return { ...task, folders: taskFolders };
    });

    return { tasks: tasksWithFolders, folders: rawCategories };
}

function DataList({ onBack }) {
    const [dataState, setDataState] = useState(generateInitialData());
    const tasks = dataState.tasks;
    const folders = dataState.folders;

    const resetData = () => {
        if (window.confirm("Êtes-vous sûr(e) de vouloir repartir de zéro (données par défaut) ?")) {
            setDataState(generateInitialData());
            setFilters({ folders: [], states: [], excludeTermine: true });
        }
    };

    const setTasks = (newTasks) => setDataState({ ...dataState, tasks: newTasks });
    const setFolders = (newFolders) => setDataState({ ...dataState, folders: newFolders });

    const [viewMode, setViewMode] = useState('taches');

    // Filters and Sorts
    const [sortBy, setSortBy] = useState('date_echeance_desc');
    const [filters, setFilters] = useState({
        folders: [],
        states: [],
        excludeTermine: true
    });

    const toggleFolderFilter = (folderId) => {
        setFilters(prev => ({
            ...prev,
            folders: prev.folders.includes(folderId) 
                ? prev.folders.filter(id => id !== folderId)
                : [...prev.folders, folderId]
        }));
    };

    const toggleStateFilter = (state) => {
        setFilters(prev => ({
            ...prev,
            states: prev.states.includes(state)
                ? prev.states.filter(s => s !== state)
                : [...prev.states, state]
        }));
    };

    const toggleExcludeTermine = () => {
        setFilters(prev => ({ ...prev, excludeTermine: !prev.excludeTermine }));
    };

    // Task editing & expanding
    const [expandedTasks, setExpandedTasks] = useState([]);
    const toggleTaskExpand = (id) => {
        setExpandedTasks(prev => prev.includes(id) ? prev.filter(tid => tid !== id) : [...prev, id]);
    };

    const [editingTaskId, setEditingTaskId] = useState(null);
    const [taskFormData, setTaskFormData] = useState({});

    const [isCreatingTask, setIsCreatingTask] = useState(false);

    // Apply filtering & sorting
    const processedTasks = useMemo(() => {
        return tasks.filter(task => {
            if (filters.excludeTermine && ETAT_TERMINE.includes(task.etat)) return false;
            
            if (filters.folders.length > 0) {
                const taskFolderIds = task.folders.map(f => f.id);
                if (!filters.folders.some(fid => taskFolderIds.includes(fid))) return false;
            }
            if (filters.states.length > 0) {
                if (!filters.states.includes(task.etat)) return false;
            }
            return true;
        }).sort((a, b) => {
            if (sortBy === 'date_echeance_desc') return new Date(b.date_echeance || 0) - new Date(a.date_echeance || 0);
            if (sortBy === 'date_echeance_asc') return new Date(a.date_echeance || 0) - new Date(b.date_echeance || 0);
            if (sortBy === 'date_creation_desc') return new Date(b.date_creation || 0) - new Date(a.date_creation || 0);
            if (sortBy === 'date_creation_asc') return new Date(a.date_creation || 0) - new Date(b.date_creation || 0);
            if (sortBy === 'name_asc') return (a.title || '').localeCompare(b.title || '');
            if (sortBy === 'name_desc') return (b.title || '').localeCompare(a.title || '');
            return 0;
        });
    }, [tasks, filters, sortBy]);

    const totalTasks = tasks.length;
    const countNotFinished = tasks.filter(t => !ETAT_TERMINE.includes(t.etat)).length;

    const startEditingTask = (task) => {
        setEditingTaskId(task.id);
        setTaskFormData({ ...task });
    };

    const stopEditingTask = () => {
        setEditingTaskId(null);
        setTaskFormData({});
    };

    const saveEditedTask = () => {
        setTasks(tasks.map(t => t.id === editingTaskId ? taskFormData : t));
        stopEditingTask();
    };

    const createNewTask = () => {
        const newTask = {
            id: Date.now(),
            title: taskFormData.title || 'Nouvelle Tâche',
            description: taskFormData.description || '',
            date_creation: new Date().toISOString().split('T')[0],
            date_echeance: taskFormData.date_echeance || new Date().toISOString().split('T')[0],
            etat: ETATS.NOUVEAU,
            folders: taskFormData.folders || []
        };
        setTasks([...tasks, newTask]);
        setIsCreatingTask(false);
        setTaskFormData({});
    };

    const updateTaskState = (id, newEtat) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, etat: newEtat } : t));
    };

    // Folders CRUD
    const [newFolderName, setNewFolderName] = useState("");
    const [editingFolderId, setEditingFolderId] = useState(null);
    const [editFolderName, setEditFolderName] = useState("");

    const addFolder = () => {
        if (newFolderName.trim()) {
            setFolders([...folders, { id: Date.now(), title: newFolderName.trim(), color: 'gray' }]);
            setNewFolderName("");
        }
    };
    const deleteFolder = (id) => {
        if (window.confirm("Supprimer ce dossier ?")) {
            setFolders(folders.filter(f => f.id !== id));
            setTasks(tasks.map(t => ({...t, folders: t.folders.filter(f => f.id !== id)})));
        }
    };

    return (
        <div className="data-list-container">
            <header className="dl-header">
                <div style={{display: 'flex', alignItems: 'center'}}>
                    <button onClick={onBack} className="back-button dl-mr10">← Retour</button>
                    <h2 style={{margin: 0}}>Mes Tâches</h2>
                </div>
                
                <div className="header-stats">
                    <span>Total: <strong>{totalTasks}</strong></span>
                    <span>En cours: <strong>{countNotFinished}</strong></span>
                </div>
            </header>

            <div className="dl-actions-bar">
                <button onClick={resetData} className="dl-btn dl-btn-warning">Réinitialiser les données</button>
                <div className="view-toggle">
                    <button className={viewMode === 'taches' ? 'active' : ''} onClick={() => setViewMode('taches')}>Tâches</button>
                    <button className={viewMode === 'dossiers' ? 'active' : ''} onClick={() => setViewMode('dossiers')}>Dossiers</button>
                </div>
            </div>

            {viewMode === 'taches' && (
                <div className="taches-view">
                    <div className="filters-section">
                        <h4>Tri et Filtres</h4>
                        
                        <div className="filter-group">
                            <label>Trier par : </label>
                            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="dl-select">
                                <option value="date_echeance_desc">Date échéance (Récent en premier)</option>
                                <option value="date_echeance_asc">Date échéance (Ancien en premier)</option>
                                <option value="date_creation_desc">Date création (Récent en premier)</option>
                                <option value="date_creation_asc">Date création (Ancien en premier)</option>
                                <option value="name_asc">Nom (A-Z)</option>
                                <option value="name_desc">Nom (Z-A)</option>
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>Filtres rapides :</label>
                            <button 
                                className={`dl-btn-filter ${filters.excludeTermine ? 'active' : ''}`}
                                onClick={toggleExcludeTermine}
                            >
                                Masquer Terminés
                            </button>
                        </div>

                        <div className="filter-group">
                            <label>Etats :</label>
                            {Object.values(ETATS).map(st => (
                                <button
                                    key={st}
                                    className={`dl-btn-filter dl-sm ${filters.states.includes(st) ? 'active' : ''}`}
                                    onClick={() => toggleStateFilter(st)}
                                    style={{ borderColor: getStatusColor(st) }}
                                >
                                    {st}
                                </button>
                            ))}
                        </div>

                        <div className="filter-group">
                            <label>Dossiers :</label>
                            {folders.map(f => (
                                <button
                                    key={f.id}
                                    className={`dl-btn-filter dl-sm ${filters.folders.includes(f.id) ? 'active' : ''}`}
                                    onClick={() => toggleFolderFilter(f.id)}
                                >
                                    {f.title}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="tasks-grid">
                        {processedTasks.map(task => {
                            const isExpanded = expandedTasks.includes(task.id);
                            const isEditing = editingTaskId === task.id;
                            const displayedFolders = isExpanded ? task.folders : task.folders.slice(0, 2);

                            return (
                                <div key={task.id} className="task-card" style={{ borderLeft: `5px solid ${getStatusColor(task.etat)}` }}>
                                    
                                    {!isEditing ? (
                                        <>
                                            <div className="task-header">
                                                <h3 className="task-title" style={{margin: 0}}>{task.title}</h3>
                                                <div className="task-state">
                                                    <select value={task.etat} onChange={(e) => updateTaskState(task.id, e.target.value)}
                                                        style={{ backgroundColor: getStatusColor(task.etat), color: 'white' }}>
                                                        {Object.values(ETATS).map(st => <option key={st} value={st}>{st}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            <div style={{fontSize: '0.9em', color: '#ccc', margin: '10px 0'}}>
                                                <span>Echéance : {task.date_echeance}</span>
                                            </div>

                                            <div className="task-folders">
                                                {displayedFolders.map(f => (
                                                    <span key={f.id} className="folder-badge selectable" onClick={() => toggleFolderFilter(f.id)}>
                                                        {f.title}
                                                    </span>
                                                ))}
                                                {!isExpanded && task.folders.length > 2 && (
                                                    <span className="folder-badge">+{task.folders.length - 2}</span>
                                                )}
                                            </div>

                                            {isExpanded && (
                                                <div className="task-details">
                                                    <p><strong>Description:</strong> {task.description || "Aucune description"}</p>
                                                    <p><strong>Créée le:</strong> {task.date_creation}</p>
                                                    <button className="dl-btn" onClick={() => startEditingTask(task)}>Editer</button>
                                                </div>
                                            )}

                                            <button className="expand-btn" onClick={() => toggleTaskExpand(task.id)}>
                                                {isExpanded ? '▲ Moins' : '▼ Plus'}
                                            </button>
                                        </>
                                    ) : (
                                        <div className="task-edit">
                                            <input 
                                                value={taskFormData.title || ''} 
                                                onChange={e => setTaskFormData({...taskFormData, title: e.target.value})} 
                                                className="dl-input"
                                                placeholder="Titre"
                                            />
                                            <textarea 
                                                value={taskFormData.description || ''} 
                                                onChange={e => setTaskFormData({...taskFormData, description: e.target.value})} 
                                                className="dl-input"
                                                placeholder="Description"
                                                rows={3}
                                            />
                                            <input 
                                                type="date"
                                                value={taskFormData.date_echeance || ''} 
                                                onChange={e => setTaskFormData({...taskFormData, date_echeance: e.target.value})} 
                                                className="dl-input"
                                            />
                                            <div style={{marginTop: '10px', display: 'flex', gap: '10px'}}>
                                                <button onClick={saveEditedTask} className="dl-btn style-success">Sauvegarder</button>
                                                <button onClick={stopEditingTask} className="dl-btn style-danger">Annuler</button>
                                            </div>
                                        </div>
                                    )}

                                </div>
                            );
                        })}
                        {processedTasks.length === 0 && <p style={{gridColumn: '1/-1', textAlign: 'center'}}>Aucune tâche ne correspond aux filtres.</p>}
                    </div>
                </div>
            )}

            {viewMode === 'dossiers' && (
                <div className="dossiers-view">
                    <div style={{marginBottom: 20}}>
                        <input value={newFolderName} onChange={e => setNewFolderName(e.target.value)} placeholder="Nouveau dossier..." className="dl-input" style={{width: 200, marginRight: 10}} />
                        <button onClick={addFolder} className="dl-btn">Créer</button>
                    </div>

                    <div className="folders-grid">
                        {folders.map(f => (
                            <div key={f.id} className="folder-card-lg">
                                {editingFolderId === f.id ? (
                                    <>
                                        <input value={editFolderName} onChange={e=>setEditFolderName(e.target.value)} className="dl-input" style={{width: '100%', marginBottom: 10}} />
                                        <div style={{display:'flex', gap: 10}}>
                                            <button className="dl-btn style-success" onClick={() => {
                                                setFolders(folders.map(fd => fd.id === f.id ? {...fd, title: editFolderName} : fd));
                                                setEditingFolderId(null);
                                            }}>OK</button>
                                            <button className="dl-btn style-danger" onClick={() => setEditingFolderId(null)}>Annuler</button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <h3>{f.title}</h3>
                                        <div style={{marginTop: 15, display: 'flex', gap: 10, justifyContent: 'center'}}>
                                            <button className="dl-btn" onClick={() => { setEditingFolderId(f.id); setEditFolderName(f.title); }}>Modif</button>
                                            <button className="dl-btn style-danger" onClick={() => deleteFolder(f.id)}>Suppr</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {isCreatingTask && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Nouvelle Tâche</h2>
                        <input value={taskFormData.title || ''} onChange={e=>setTaskFormData({...taskFormData, title: e.target.value})} className="dl-input" placeholder="Titre" style={{width: '100%', boxSizing: 'border-box', marginBottom: 10}} />
                        <textarea value={taskFormData.description || ''} onChange={e=>setTaskFormData({...taskFormData, description: e.target.value})} className="dl-input" placeholder="Description" rows={3} style={{width: '100%', boxSizing: 'border-box', marginBottom: 10}} />
                        <label>Date échéance: </label>
                        <input type="date" value={taskFormData.date_echeance || ''} onChange={e=>setTaskFormData({...taskFormData, date_echeance: e.target.value})} className="dl-input" style={{marginBottom: 10}} />
                        
                        <div style={{marginBottom: 10}}>
                            <label>Dossiers : </label>
                            <div style={{display:'flex', flexWrap:'wrap', gap: 5, marginTop: 5}}>
                                {folders.map(f => {
                                    const isSelected = (taskFormData.folders || []).some(tf => tf.id === f.id);
                                    return (
                                        <span key={f.id} className={`folder-badge selectable ${isSelected?'selected':''}`} 
                                            onClick={() => {
                                                const currentFolders = taskFormData.folders || [];
                                                if (isSelected) setTaskFormData({...taskFormData, folders: currentFolders.filter(tf => tf.id !== f.id)});
                                                else setTaskFormData({...taskFormData, folders: [...currentFolders, f]});
                                            }}>
                                            {f.title}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={{display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20}}>
                            <button className="dl-btn style-danger" onClick={() => setIsCreatingTask(false)}>Annuler</button>
                            <button className="dl-btn style-success" onClick={createNewTask}>Créer</button>
                        </div>
                    </div>
                </div>
            )}

            <footer className="dl-footer">
                <button className="fab-button" onClick={() => setIsCreatingTask(true)}>+</button>
            </footer>
        </div>
    );
}

export default DataList;
