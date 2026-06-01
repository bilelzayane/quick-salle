SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";



-- Base de données : `reservation-salles`


-- Structure de la table `reservation`


CREATE TABLE `reservation` (
  `id_reservation` int(11) NOT NULL,
  `id_utilisateur` int(11) NOT NULL,
  `id_salle` int(11) NOT NULL,
  `date_debut` datetime NOT NULL,
  `date_fin` datetime NOT NULL,
  `statut` varchar(50) NOT NULL DEFAULT 'En attente',
  `date_creation` datetime NOT NULL DEFAULT current_timestamp(),
  `montant_total` decimal(10,2) NOT NULL CHECK (`montant_total` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- Déchargement des données de la table `reservation`


INSERT INTO `reservation` (`id_reservation`, `id_utilisateur`, `id_salle`, `date_debut`, `date_fin`, `statut`, `date_creation`, `montant_total`) VALUES
(1, 1, 1, '2024-12-15 09:00:00', '2024-12-15 12:00:00', 'Confirmée', '2025-12-14 14:51:32', 450.00),
(2, 2, 2, '2024-12-16 14:00:00', '2024-12-16 16:00:00', 'Confirmée', '2025-12-14 14:51:32', 160.00),
(3, 3, 4, '2024-12-17 18:00:00', '2024-12-17 20:00:00', 'En attente', '2025-12-14 14:51:32', 400.00),
(4, 1, 5, '2024-12-20 19:00:00', '2024-12-20 22:00:00', 'Confirmée', '2025-12-14 14:51:32', 1500.00),
(5, 4, 3, '2024-12-18 10:00:00', '2024-12-18 12:00:00', 'Confirmée', '2025-12-14 14:51:32', 200.00);




-- Structure de la table `salle`


CREATE TABLE `salle` (
  `id_salle` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `capacite` int(11) NOT NULL CHECK (`capacite` > 0),
  `localisation` varchar(255) NOT NULL,
  `prix_heure` decimal(10,2) NOT NULL CHECK (`prix_heure` >= 0),
  `id_type` int(11) NOT NULL,
  `disponible` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- Déchargement des données de la table `salle`


INSERT INTO `salle` (`id_salle`, `nom`, `capacite`, `localisation`, `prix_heure`, `id_type`, `disponible`) VALUES
(1, 'Salle A - Conférence', 50, 'Bâtiment A, 1er étage', 150.00, 1, 1),
(2, 'Salle B - Réunion', 15, 'Bâtiment A, 2ème étage', 80.00, 2, 1),
(3, 'Salle C - Réunion', 20, 'Bâtiment A, 2ème étage', 100.00, 2, 1),
(4, 'Gymnase Principal', 200, 'Bâtiment B, Rez-de-chaussée', 200.00, 3, 1),
(5, 'Auditorium Grand', 500, 'Bâtiment C, 1er étage', 500.00, 4, 1),
(6, 'Salle Polyvalente 1', 100, 'Bâtiment D, Rez-de-chaussée', 180.00, 5, 1);


-- Structure de la table `equipement`


CREATE TABLE `equipement` (
  `id_equipement` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- Déchargement des données de la table `equipement`


INSERT INTO `equipement` (`id_equipement`, `nom`, `description`) VALUES
(1, 'Projecteur', 'Projecteur vidéo pour présentations'),
(2, 'Écran', 'Écran de projection'),
(3, 'Micro', 'Microphone pour conférences'),
(4, 'WiFi', 'Connexion Internet sans fil'),
(5, 'Tableau blanc', 'Tableau blanc effaçable'),
(6, 'Vidéoprojecteur', 'Vidéoprojecteur haute définition'),
(7, 'Équipements sportifs', 'Équipements pour activités sportives'),
(8, 'Vestiaires', 'Vestiaires avec douches'),
(9, 'Scène', 'Scène pour spectacles et événements'),
(10, 'Sonorisation', 'Système de sonorisation professionnel'),
(11, 'Éclairage', 'Système d\'éclairage scénique'),
(12, 'Équipements modulables', 'Équipements pouvant être réorganisés'),
(13, 'Cuisine', 'Cuisine équipée');



-- Structure de la table `salle_equipement`


CREATE TABLE `salle_equipement` (
  `id_salle` int(11) NOT NULL,
  `id_equipement` int(11) NOT NULL,
  PRIMARY KEY (`id_salle`, `id_equipement`),
  KEY `id_equipement` (`id_equipement`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- Déchargement des données de la table `salle_equipement`


INSERT INTO `salle_equipement` (`id_salle`, `id_equipement`) VALUES
-- Salle A - Conférence (id_salle = 1)
(1, 1), -- Projecteur
(1, 2), -- Écran
(1, 3), -- Micro
(1, 4), -- WiFi
-- Salle B - Réunion (id_salle = 2)
(2, 5), -- Tableau blanc
(2, 4), -- WiFi
-- Salle C - Réunion (id_salle = 3)
(3, 5), -- Tableau blanc
(3, 6), -- Vidéoprojecteur
(3, 4), -- WiFi
-- Gymnase Principal (id_salle = 4)
(4, 7), -- Équipements sportifs
(4, 8), -- Vestiaires
-- Auditorium Grand (id_salle = 5)
(5, 9),  -- Scène
(5, 10), -- Sonorisation
(5, 11), -- Éclairage
(5, 4),  -- WiFi
-- Salle Polyvalente 1 (id_salle = 6)
(6, 12), -- Équipements modulables
(6, 13); -- Cuisine



-- Structure de la table `type_salle`


CREATE TABLE `type_salle` (
  `id_type` int(11) NOT NULL,
  `libelle` varchar(100) NOT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- Déchargement des données de la table `type_salle`


INSERT INTO `type_salle` (`id_type`, `libelle`, `description`) VALUES
(1, 'Conférence', 'Salle équipée pour des conférences et présentations'),
(2, 'Réunion', 'Salle de réunion standard pour petits groupes'),
(3, 'Salle de sport', 'Espace sportif pour activités physiques'),
(4, 'Auditorium', 'Grande salle pour événements et spectacles'),
(5, 'Salle polyvalente', 'Salle adaptable à différents types d\'événements');



-- Structure de la table `utilisateur`


CREATE TABLE `utilisateur` (
  `id_utilisateur` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `telephone` varchar(20) DEFAULT NULL,
  `mot_de_passe` varchar(255) NOT NULL,
  `role` enum('admin','client') NOT NULL DEFAULT 'client',
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- Déchargement des données de la table `utilisateur`


INSERT INTO `utilisateur` (`id_utilisateur`, `nom`, `prenom`, `email`, `telephone`, `mot_de_passe`, `role`, `date_creation`) VALUES
(1, 'Admin', 'Système', 'admin@reservation.com', '0600000000', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', '2025-12-14 14:51:32'),
(2, 'Dupont', 'Jean', 'jean.dupont@email.com', '0612345678', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', '2025-12-14 14:51:32'),
(3, 'Martin', 'Marie', 'marie.martin@email.com', '0698765432', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', '2025-12-14 14:51:32'),
(4, 'Bernard', 'Pierre', 'pierre.bernard@email.com', '0654321098', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', '2025-12-14 14:51:32'),
(5, 'Dubois', 'Sophie', 'sophie.dubois@email.com', '0611223344', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', '2025-12-14 14:51:32'),
(6, 'Moreau', 'Luc', 'luc.moreau@email.com', '0699887766', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', '2025-12-14 14:51:32');

-- Index pour les tables déchargées



-- Index pour la table `reservation`

ALTER TABLE `reservation`
  ADD PRIMARY KEY (`id_reservation`),
  ADD KEY `id_utilisateur` (`id_utilisateur`),
  ADD KEY `id_salle` (`id_salle`);


-- Index pour la table `salle`

ALTER TABLE `salle`
  ADD PRIMARY KEY (`id_salle`),
  ADD KEY `id_type` (`id_type`);


-- Index pour la table `equipement`

ALTER TABLE `equipement`
  ADD PRIMARY KEY (`id_equipement`),
  ADD UNIQUE KEY `nom` (`nom`);


-- Index pour la table `salle_equipement`

ALTER TABLE `salle_equipement`
  ADD KEY `id_salle` (`id_salle`),
  ADD KEY `id_equipement` (`id_equipement`);


-- Index pour la table `type_salle`

ALTER TABLE `type_salle`
  ADD PRIMARY KEY (`id_type`),
  ADD UNIQUE KEY `libelle` (`libelle`);


-- Index pour la table `utilisateur`

ALTER TABLE `utilisateur`
  ADD PRIMARY KEY (`id_utilisateur`),
  ADD UNIQUE KEY `email` (`email`);


-- AUTO_INCREMENT pour les tables déchargées--


-- AUTO_INCREMENT pour la table `reservation`

ALTER TABLE `reservation`
  MODIFY `id_reservation` int(11) NOT NULL AUTO_INCREMENT;


-- AUTO_INCREMENT pour la table `salle`

ALTER TABLE `salle`
  MODIFY `id_salle` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;


-- AUTO_INCREMENT pour la table `equipement`

ALTER TABLE `equipement`
  MODIFY `id_equipement` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;


-- AUTO_INCREMENT pour la table `type_salle`

ALTER TABLE `type_salle`
  MODIFY `id_type` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;


-- AUTO_INCREMENT pour la table `utilisateur`

ALTER TABLE `utilisateur`
  MODIFY `id_utilisateur` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;


-- Contraintes pour les tables déchargées


-- Contraintes pour la table `reservation`

ALTER TABLE `reservation`
  ADD CONSTRAINT `reservation_ibfk_1` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateur` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `reservation_ibfk_2` FOREIGN KEY (`id_salle`) REFERENCES `salle` (`id_salle`) ON UPDATE CASCADE;


-- Contraintes pour la table `salle`

ALTER TABLE `salle`
  ADD CONSTRAINT `salle_ibfk_1` FOREIGN KEY (`id_type`) REFERENCES `type_salle` (`id_type`) ON UPDATE CASCADE;


-- Contraintes pour la table `salle_equipement`

ALTER TABLE `salle_equipement`
  ADD CONSTRAINT `salle_equipement_ibfk_1` FOREIGN KEY (`id_salle`) REFERENCES `salle` (`id_salle`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `salle_equipement_ibfk_2` FOREIGN KEY (`id_equipement`) REFERENCES `equipement` (`id_equipement`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;