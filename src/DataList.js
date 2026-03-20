import React, { useState } from 'react';
import datas from './cfg/datas.json';
import './App.css';

export const ETATS = {
    NOUVEAU: 'Nouveau',
    EN_COURS: 'En cours',
    REUSSI: 'Réussi',
    EN_ATTENTE: 'En attente',
    ABANDONNE: 'Abandonné',
}

export const ETAT_TERMINE = [
    ETATS.REUSSI,
    ETATS.ABANDONNE,
]

const getStatusColor = (status) => {
    switch (status) {
        case ETATS.REUSSI:
            return '#4CAF50';
        case ETATS.ABANDONNE:
            return '#F44336';
        case ETATS.EN_ATTENTE:
            return '#FF9800';
        case ETATS.NOUVEAU:
            return '#2196F3';
        case ETATS.EN_COURS:
            return '#280137';
        default:
            return '#9E9E9E';
    }
};

function DataList({ onBack }) {
    const [tasks, setTasks] = useState((datas.tasks || []).map(task => {
        // Normalisation des anciens états pour correspondre aux nouveaux
        if (task.etat === 'Reussi') return { ...task, etat: ETATS.REUSSI };
        if (task.etat === 'Abandoné') return { ...task, etat: ETATS.ABANDONNE };
        return task;
    }));

    const [viewMode, setViewMode] = useState('taches'); // 'taches' or 'dossiers'
    const [folders, setFolders] = useState(datas.folders || []);
    const [newFolderName, setNewFolderName] = useState("");
    const [editingFolderId, setEditingFolderId] = useState(null);
    const [editFolderName, setEditFolderName] = useState("");

    // Folder CRUD
    const addFolder = () => {
        if (newFolderName.trim()) {
            const newFolder = {
                id: Date.now(),
                name: newFolderName.trim(),
                createdAt: new Date().toISOString()
            };
            setFolders([...folders, newFolder]);
            setNewFolderName("");
        }
    };

    const deleteFolder = (id) => {
        if (window.confirm("Voulez-vous vraiment supprimer ce dossier ?")) {
            setFolders(folders.filter(f => f.id !== id));
        }
    };

    const startEditingFolder = (folder) => {
        setEditingFolderId(folder.id);
        setEditFolderName(folder.name);
    };

    const saveEditingFolder = () => {
        setFolders(folders.map(f => f.id === editingFolderId ? { ...f, name: editFolderName } : f));
        setEditingFolderId(null);
        setEditFolderName("");
    };

    const [editingId, setEditingId] = useState(null);
    const [editDescription, setEditDescription] = useState("");

    const startEditing = (task) => {
        setEditingId(task.id);
        setEditDescription(task.description || "");
    };

    const saveEditing = () => {
        setTasks(tasks.map(t => t.id === editingId ? { ...t, description: editDescription } : t));
        setEditingId(null);
        setEditDescription("");
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditDescription("");
    };

    const handleChangeState = (id, newState) => {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, etat: newState } : task
        ));
    };

    // Task Filtering Logic
    const displayedTasks = tasks
        .filter(task => {
            // Default active filter: Exclude finished tasks
            return !ETAT_TERMINE.includes(task.etat);
        })
        .sort((a, b) => {
            // Sort by date_echeance descending (latest first)
            return new Date(b.date_echeance) - new Date(a.date_echeance);
        });

    return (
        <div className="App-header data-list-container">
            <button onClick={onBack} className="back-button">
                &larr; Retour
            </button>

            <h1 className="title">Liste des Données</h1>

            <div className="view-toggle-container">
                <button 
                    className={`view-toggle-btn ${viewMode === 'taches' ? 'active' : ''}`}
                    onClick={() => setViewMode('taches')}
                >
                    Voir les Tâches
                </button>
                <button 
                    className={`view-toggle-btn ${viewMode === 'dossiers' ? 'active' : ''}`}
                    onClick={() => setViewMode('dossiers')}
                >
                    Voir les Dossiers
                </button>
            </div>

            {viewMode === 'taches' ? (
                <div className="tasks">
                    <ul className="tasks-grid">
                        {displayedTasks.map(task => (
                            <li key={task.id} className="task-card" style={{
                                borderLeft: `5px solid ${getStatusColor(task.etat)}`
                            }}>
                            <div className="task-state-wrapper">
                                <select
                                    value={task.etat}
                                    onChange={(e) => handleChangeState(task.id, e.target.value)}
                                    title={task.etat}
                                    className="state-button"
                                    style={{
                                        backgroundColor: getStatusColor(task.etat)
                                    }}
                                >
                                    {Object.values(ETATS).map(etat => (
                                        <option key={etat} value={etat} style={{ backgroundColor: '#fff', color: '#333' }}>{etat}</option>
                                    ))}
                                </select>
                            </div>
                            <h3 className="task-title">{task.title}</h3>
                            {editingId === task.id ? (
                                <div className="task-description-editing">
                                    <strong>Description:</strong>
                                    <textarea 
                                        value={editDescription}
                                        onChange={(e) => setEditDescription(e.target.value)}
                                        className="task-textarea"
                                    />
                                </div>
                            ) : (
                                <p><strong>Description:</strong> {task.description || "Aucune description"}</p>
                            )}
                            <p><strong>Date Création:</strong> {task.date_creation}</p>
                            <p><strong>Date Échéance:</strong> {task.date_echeance}</p>
                            <p><strong>État:</strong> {task.etat}</p>
                            {task.equipiers && (
                                <p><strong>Équipiers:</strong> {task.equipiers.map(e => e.name).join(', ')}</p>
                            )}
                             {editingId === task.id ? (
                                 <div className="task-actions">
                                    <button onClick={saveEditing} className="btn-action btn-validate">
                                        Valider
                                    </button>
                                     <button onClick={cancelEditing} className="btn-action btn-cancel">
                                        Annuler
                                    </button>
                                 </div>
                             ) : (
                                <button 
                                    onClick={() => startEditing(task)}
                                    className="btn-edit-desc"
                                >
                                    Modifier la description
                                </button>
                             )}
                        </li>
                    ))}
                    </ul>
                </div>
            ) : (
                <div className="folders-list-container">
                    <div className="folder-create-container">
                        <input 
                            type="text" 
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            placeholder="Nom du nouveau dossier"
                            className="folder-input"
                        />
                        <button onClick={addFolder} className="play-button" style={{ padding: '10px 20px', margin: 0 }}>
                            Créer Dossier
                        </button>
                    </div>
                    <div className="folders-grid">
                        {folders.length === 0 ? (
                            <p style={{ gridColumn: '1/-1', textAlign: 'center' }}>Aucun dossier. Créez-en un !</p>
                        ) : (
                            folders.map(folder => (
                                <div key={folder.id} className="folder-card">
                                    <div className="folder-icon">📁</div>
                                    {editingFolderId === folder.id ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                            <input 
                                                value={editFolderName}
                                                onChange={(e) => setEditFolderName(e.target.value)}
                                                className="folder-input"
                                                style={{ width: '100%', boxSizing: 'border-box' }}
                                                autoFocus
                                            />
                                            <div style={{ display: 'flex', gap: '5px' }}>
                                                <button onClick={saveEditingFolder} className="btn-folder-action" style={{ backgroundColor: '#4CAF50', flex: 1 }}>OK</button>
                                                <button onClick={() => setEditingFolderId(null)} className="btn-folder-action" style={{ backgroundColor: '#F44336', flex: 1 }}>X</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <h3 className="folder-name">{folder.name}</h3>
                                    )}
                                    <div className="folder-actions">
                                        <button onClick={() => startEditingFolder(folder)} className="btn-folder-action">✏️ Modifier</button>
                                        <button onClick={() => deleteFolder(folder.id)} className="btn-folder-action btn-folder-delete">🗑️ Supprimer</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default DataList;
