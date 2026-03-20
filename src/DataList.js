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
        if (task.etat === 'Reussi') return { ...task, etat: ETATS.REUSSI };
        if (task.etat === 'Abandoné') return { ...task, etat: ETATS.ABANDONNE };
        return task;
    }));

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

    return (
        <div className="App-header data-list-container">
            <button onClick={onBack} className="back-button">
                &larr; Retour
            </button>

            <h1 className="title">Liste des Données</h1>

            <div className="tasks">
                <ul className="tasks-grid">
                    {tasks.map(task => (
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
        </div>
    );
}

export default DataList;
