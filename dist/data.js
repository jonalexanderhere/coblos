// Default candidates data
export const defaultCandidates = [
    {
        id: 1,
        name: "Ispa",
        position: "chairman",
        class: "XII IPA 1",
        photo: "calon1.jpg",
        votes: 0,
        paslon: 1
    },
    {
        id: 2,
        name: "Alip",
        position: "vice_chairman",
        class: "XII IPA 1",
        photo: "calon1.jpg",
        votes: 0,
        paslon: 1
    },
    {
        id: 3,
        name: "Dimas",
        position: "chairman",
        class: "XII IPS 2",
        photo: "calon3.jpg",
        votes: 0,
        paslon: 2
    },
    {
        id: 4,
        name: "Aceng",
        position: "vice_chairman",
        class: "XII IPS 2",
        photo: "calon3.jpg",
        votes: 0,
        paslon: 2
    },
    {
        id: 5,
        name: "Nova",
        position: "chairman",
        class: "XII IPA 3",
        photo: "calon2.jpg",
        votes: 0,
        paslon: 3
    },
    {
        id: 6,
        name: "Sasha",
        position: "vice_chairman",
        class: "XII IPA 3",
        photo: "calon2.jpg",
        votes: 0,
        paslon: 3
    }
];
// Data storage keys
export const STORAGE_KEYS = {
    CANDIDATES: 'candidates',
    VOTERS: 'voters',
    VOTES: 'votes',
    SYNC_DATA: 'syncData',
    LAST_SYNC: 'lastSync'
};
// Chart colors for each paslon
export const PASLON_COLORS = {
    1: {
        primary: 'rgba(99, 102, 241, 0.8)',
        border: 'rgba(99, 102, 241, 1)',
        name: 'Paslon 1'
    },
    2: {
        primary: 'rgba(16, 185, 129, 0.8)',
        border: 'rgba(16, 185, 129, 1)',
        name: 'Paslon 2'
    },
    3: {
        primary: 'rgba(245, 158, 11, 0.8)',
        border: 'rgba(245, 158, 11, 1)',
        name: 'Paslon 3'
    }
};
// Paslon information
export const PASLON_INFO = {
    1: {
        chairman: "Ispa",
        viceChairman: "Alip",
        class: "XII IPA 1",
        photo: "calon1.jpg"
    },
    2: {
        chairman: "Dimas",
        viceChairman: "Aceng",
        class: "XII IPS 2",
        photo: "calon3.jpg"
    },
    3: {
        chairman: "Nova",
        viceChairman: "Sasha",
        class: "XII IPA 3",
        photo: "calon2.jpg"
    }
};
//# sourceMappingURL=data.js.map