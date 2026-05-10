-- ============================================================
--  BloodLink - Script SQL de la Base de Données
--  Équivalent relationnel de la structure Firestore
--  Généré le : 2026-05-02
-- ============================================================

-- ============================================================
-- NOTE : Firestore est une base NoSQL (document-oriented).
-- Ce script SQL représente son équivalent relationnel (SGBDR).
-- Les types JSON sont utilisés pour les tableaux Firestore
-- (ex: bloodTypes TEXT[] ou JSON selon le SGBDR cible).
-- Ce script est compatible MySQL 8+ / PostgreSQL 14+ / SQLite 3
-- ============================================================
-- ===========================================================
-- LE DIAGRAMME MLD 
users (#id, full_name, email, phone, blood_type, role, photo_url, donation_count, lives_saved, score, created_at)

blood_requests (#id, title, patient_name, urgency, hospital, notes, status, type, requester_id (FK), required_people, accepted_count, finalized_at, finalized_donor_id, created_at)

blood_request_blood_types (#request_id (FK), #blood_type)

acceptances (#id, request_id (FK), donor_id (FK), donor_name, request_title, patient_name, blood_type, phone, email, accepted_at)

chats (#id, request_id (FK), user1_id (FK), user2_id (FK), created_at)

messages (#id, chat_id (FK), text, sender_id (FK), sender_name, created_at)

-- ============================================================
-- TABLE 1 : USERS
-- Collection Firestore : /users/{uid}
-- Créée lors de l'inscription via authService.js -> registerDonor()
-- Le document ID = UID Firebase Authentication de l'utilisateur
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id              VARCHAR(128)    PRIMARY KEY,           -- UID Firebase Auth (ex: 'abc123xyz')
    full_name       VARCHAR(255)    NOT NULL,              -- Nom complet (fullName)
    email           VARCHAR(255)    NOT NULL UNIQUE,       -- Adresse email
    phone           VARCHAR(30)     NOT NULL,              -- Numéro de téléphone
    blood_type      VARCHAR(5)      NOT NULL,              -- Groupe sanguin : 'A+','A-','B+','B-','AB+','AB-','O+','O-'
    role            VARCHAR(20)     NOT NULL DEFAULT 'donor',  -- Rôle : 'donor' | 'admin'
    photo_url       TEXT            DEFAULT NULL,          -- URL photo de profil (Firebase Storage)
    donation_count  INT             NOT NULL DEFAULT 0,    -- Nombre de dons effectués
    lives_saved     INT             NOT NULL DEFAULT 0,    -- Nombre de vies sauvées
    score           INT             NOT NULL DEFAULT 0,    -- Score de l'utilisateur (gamification)
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Contraintes métier
    CONSTRAINT chk_blood_type CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    CONSTRAINT chk_role       CHECK (role IN ('donor', 'admin'))
);


-- ============================================================
-- TABLE 2 : BLOOD_REQUESTS
-- Collection Firestore : /bloodRequests/{requestId}
-- Créée par CreateBloodRequest.tsx via addDoc()
-- ============================================================

CREATE TABLE IF NOT EXISTS blood_requests (
    id              VARCHAR(128)    PRIMARY KEY,           -- ID auto-généré par Firestore
    title           VARCHAR(255)    NOT NULL,              -- Titre de la demande
    patient_name    VARCHAR(255)    NOT NULL,              -- Nom du patient
    urgency         VARCHAR(20)     NOT NULL DEFAULT 'NORMAL', -- Niveau d'urgence : 'URGENT' | 'MODERATE' | 'NORMAL'
    hospital        VARCHAR(255)    NOT NULL,              -- Établissement hospitalier
    notes           TEXT            DEFAULT NULL,          -- Informations complémentaires
    status          VARCHAR(20)     NOT NULL DEFAULT 'PENDING', -- Statut : 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'CANCELLED'
    type            VARCHAR(30)     NOT NULL DEFAULT 'CITIZEN_SOS', -- Type : 'CITIZEN_SOS' | 'HOSPITAL_SOS'
    requester_id    VARCHAR(128)    NOT NULL,              -- UID du demandeur (FK -> users.id)
    required_people INT             NOT NULL DEFAULT 1     CHECK (required_people BETWEEN 1 AND 30), -- Nb donneurs requis (max 30)
    accepted_count  INT             NOT NULL DEFAULT 0,    -- Nb de donneurs ayant accepté
    finalized_at    TIMESTAMP       DEFAULT NULL,          -- Date de finalisation du don
    finalized_donor_id VARCHAR(128) DEFAULT NULL,          -- UID du donneur qui a finalisé
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Contraintes
    CONSTRAINT chk_urgency CHECK (urgency IN ('URGENT', 'MODERATE', 'NORMAL')),
    CONSTRAINT chk_status  CHECK (status IN ('PENDING', 'ACCEPTED', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT chk_type    CHECK (type IN ('CITIZEN_SOS', 'HOSPITAL_SOS')),
    CONSTRAINT fk_requester FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE
);


-- ============================================================
-- TABLE 3 : BLOOD_REQUEST_BLOOD_TYPES  (table de jonction)
-- Firestore : champ 'bloodTypes' (array) dans /bloodRequests/{id}
-- En SQL, un tableau Firestore devient une table de relation N-N
-- ============================================================

CREATE TABLE IF NOT EXISTS blood_request_blood_types (
    request_id  VARCHAR(128) NOT NULL,
    blood_type  VARCHAR(5)   NOT NULL,

    PRIMARY KEY (request_id, blood_type),
    CONSTRAINT fk_req_bt_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
    CONSTRAINT chk_bt CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-'))
);


-- ============================================================
-- TABLE 4 : ACCEPTANCES (Sous-collection Firestore)
-- Collection Firestore : /bloodRequests/{requestId}/acceptances/{donorUid}
-- Créée dans DonorAlertsScreen.tsx via handleAccept() -> setDoc()
-- Représente un donneur qui accepte de répondre à une demande
-- ============================================================

CREATE TABLE IF NOT EXISTS acceptances (
    id              VARCHAR(128)    PRIMARY KEY,           -- ID du document (= UID du donneur dans Firestore)
    request_id      VARCHAR(128)    NOT NULL,              -- Référence à la demande de sang
    donor_id        VARCHAR(128)    NOT NULL,              -- UID du donneur
    donor_name      VARCHAR(255)    NOT NULL,              -- Nom complet du donneur (dénormalisé)
    request_title   VARCHAR(255)    DEFAULT NULL,          -- Titre de la demande (dénormalisé)
    patient_name    VARCHAR(255)    DEFAULT NULL,          -- Nom du patient (dénormalisé)
    blood_type      VARCHAR(5)      NOT NULL,              -- Groupe sanguin du donneur
    phone           VARCHAR(30)     DEFAULT NULL,          -- Téléphone du donneur (dénormalisé)
    email           VARCHAR(255)    DEFAULT NULL,          -- Email du donneur
    accepted_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Unicité : un donneur ne peut accepter qu'une fois par demande
    CONSTRAINT uq_acceptance UNIQUE (request_id, donor_id),

    CONSTRAINT fk_acc_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_acc_donor   FOREIGN KEY (donor_id)   REFERENCES users(id)           ON DELETE CASCADE,
    CONSTRAINT chk_acc_bt     CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-'))
);


-- ============================================================
-- TABLE 5 : CHATS
-- Collection Firestore : /chats/{chatId}
-- Le chatId suit le format : "{requestId}_{donorUid}"
-- Créé implicitement lors de l'envoi du premier message
-- ============================================================

CREATE TABLE IF NOT EXISTS chats (
    id              VARCHAR(256)    PRIMARY KEY,           -- Format : "{requestId}_{donorUid}"
    request_id      VARCHAR(128)    NOT NULL,              -- Référence à la demande associée
    user1_id        VARCHAR(128)    NOT NULL,              -- UID du 1er participant (demandeur)
    user2_id        VARCHAR(128)    NOT NULL,              -- UID du 2ème participant (donneur)
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_chat_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_chat_user1   FOREIGN KEY (user1_id)   REFERENCES users(id)           ON DELETE CASCADE,
    CONSTRAINT fk_chat_user2   FOREIGN KEY (user2_id)   REFERENCES users(id)           ON DELETE CASCADE
);


-- ============================================================
-- TABLE 6 : MESSAGES (Sous-collection Firestore)
-- Collection Firestore : /chats/{chatId}/messages/{messageId}
-- Créée dans ChatScreen.tsx via handleSend() -> addDoc()
-- Ordonnée par createdAt ASC dans l'application
-- ============================================================

CREATE TABLE IF NOT EXISTS messages (
    id          VARCHAR(128)    PRIMARY KEY,               -- ID auto-généré par Firestore
    chat_id     VARCHAR(256)    NOT NULL,                  -- Référence au chat parent
    text        TEXT            NOT NULL,                  -- Contenu du message (max 500 chars)
    sender_id   VARCHAR(128)    NOT NULL,                  -- UID de l'expéditeur
    sender_name VARCHAR(255)    NOT NULL,                  -- Nom de l'expéditeur (dénormalisé)
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_msg_chat   FOREIGN KEY (chat_id)   REFERENCES chats(id)  ON DELETE CASCADE,
    CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id)  ON DELETE CASCADE,
    CONSTRAINT chk_msg_length CHECK (LENGTH(text) <= 500)
);


-- ============================================================
-- INDEXES de performance
-- ============================================================

-- Recherche des demandes en attente (DonorAlertsScreen)
CREATE INDEX IF NOT EXISTS idx_br_status       ON blood_requests (status);

-- Recherche des demandes d'un utilisateur (HistoryScreen)
CREATE INDEX IF NOT EXISTS idx_br_requester    ON blood_requests (requester_id);

-- Recherche des dons d'un donneur (HistoryScreen)
CREATE INDEX IF NOT EXISTS idx_acc_donor       ON acceptances (donor_id);

-- Recherche des acceptances pour une demande (BloodRequestStatus)
CREATE INDEX IF NOT EXISTS idx_acc_request     ON acceptances (request_id);

-- Récupération des messages d'un chat (ChatScreen)
CREATE INDEX IF NOT EXISTS idx_msg_chat_date   ON messages (chat_id, created_at ASC);

-- Recherche des groupes sanguins requis
CREATE INDEX IF NOT EXISTS idx_brbt_blood      ON blood_request_blood_types (blood_type);


-- ============================================================
-- DONNÉES DE RÉFÉRENCE (ENUMS / Lookup)
-- ============================================================

-- Groupes sanguins valides
-- 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'

-- Niveaux d'urgence
-- 'URGENT'   → rouge (#E63946)
-- 'MODERATE' → orange/ambre (#F59E0B)
-- 'NORMAL'   → vert/gris

-- Statuts de demande
-- 'PENDING'   → Demande publiée, visible par les donneurs
-- 'ACCEPTED'  → Au moins un donneur en route
-- 'COMPLETED' → Don finalisé (via QR Code ou confirmation)
-- 'CANCELLED' → Annulée par le demandeur

-- Types de demande
-- 'CITIZEN_SOS'  → Demande émanant d'un citoyen
-- 'HOSPITAL_SOS' → Demande émanant d'un hôpital


-- ============================================================
-- EXEMPLE D'INSERTION (données de test)
-- ============================================================

-- Utilisateur 1 (demandeur)
INSERT INTO users (id, full_name, email, phone, blood_type, role, donation_count, lives_saved, score)
VALUES 
  ('uid_001', 'Ahmed Ben Salem', 'ahmed@example.com', '+216 20 000 001', 'O+', 'donor', 5, 3, 150),
  ('uid_002', 'Fatma Trabelsi',  'fatma@example.com', '+216 20 000 002', 'A+', 'donor', 12, 8, 360),
  ('uid_003', 'Mohamed Karray',  'med@example.com',   '+216 20 000 003', 'B-', 'donor', 0,  0, 0  );

-- Demande de sang
INSERT INTO blood_requests (id, title, patient_name, urgency, hospital, notes, status, type, requester_id, required_people, accepted_count)
VALUES 
  ('req_001', 'Urgence Bloc Opératoire', 'Jean Dupont', 'URGENT', 'Hôpital Charles Nicolle',
   'Chirurgie urgente, patient en salle 3', 'PENDING', 'CITIZEN_SOS', 'uid_001', 3, 1);

-- Groupes sanguins requis pour la demande
INSERT INTO blood_request_blood_types (request_id, blood_type) VALUES 
  ('req_001', 'O+'),
  ('req_001', 'O-');

-- Acceptation par un donneur
INSERT INTO acceptances (id, request_id, donor_id, donor_name, request_title, patient_name, blood_type, phone, email)
VALUES 
  ('uid_002', 'req_001', 'uid_002', 'Fatma Trabelsi', 'Urgence Bloc Opératoire', 'Jean Dupont', 'A+', '+216 20 000 002', 'fatma@example.com');

-- Chat entre demandeur et donneur
INSERT INTO chats (id, request_id, user1_id, user2_id)
VALUES 
  ('req_001_uid_002', 'req_001', 'uid_001', 'uid_002');

-- Messages dans le chat
INSERT INTO messages (id, chat_id, text, sender_id, sender_name)
VALUES 
  ('msg_001', 'req_001_uid_002', 'Bonjour, je suis disponible pour le don.', 'uid_002', 'Fatma Trabelsi'),
  ('msg_002', 'req_001_uid_002', 'Merci ! Présentez-vous à l'accueil du bloc.', 'uid_001', 'Ahmed Ben Salem');
