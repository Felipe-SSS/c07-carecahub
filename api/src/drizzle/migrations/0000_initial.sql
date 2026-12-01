CREATE TABLE `GroupMember` (
	`student_id` int NOT NULL,
	`group_id` int NOT NULL,
	`is_leader` tinyint NOT NULL DEFAULT 0,
	`joined_at` datetime NOT NULL,
	CONSTRAINT `GroupMember_student_id_group_id_pk` PRIMARY KEY(`student_id`,`group_id`)
);
--> statement-breakpoint
CREATE TABLE `Group` (
	`id` int AUTO_INCREMENT NOT NULL,
	`friendlyId` varchar(30) NOT NULL,
	`project_id` int,
	`created_at` datetime NOT NULL,
	`updated_at` datetime NOT NULL,
	`deleted_at` datetime,
	CONSTRAINT `Group_id` PRIMARY KEY(`id`),
	CONSTRAINT `project_id_UNIQUE` UNIQUE(`project_id`)
);
--> statement-breakpoint
CREATE TABLE `Mentor` (
	`id` int NOT NULL,
	`registration` int NOT NULL,
	`consultation_hours` varchar(40) NOT NULL,
	CONSTRAINT `Mentor_id` PRIMARY KEY(`id`),
	CONSTRAINT `registration_UNIQUE` UNIQUE(`registration`)
);
--> statement-breakpoint
CREATE TABLE `Project` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(45) NOT NULL,
	`description` text NOT NULL,
	`dependency_manager` varchar(15) NOT NULL,
	`tecnologies` json NOT NULL,
	`repository_type` enum('Monorepo','Multirepo') NOT NULL,
	`created_at` datetime NOT NULL,
	`updated_at` datetime NOT NULL,
	`deleted_at` datetime,
	CONSTRAINT `Project_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `Repository` (
	`id` int AUTO_INCREMENT NOT NULL,
	`project_id` int NOT NULL,
	`github_url` varchar(50) NOT NULL,
	`included_in_organization` tinyint NOT NULL,
	`created_at` datetime NOT NULL,
	`updated_at` datetime NOT NULL,
	`deleted_at` datetime,
	CONSTRAINT `Repository_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `Student` (
	`id` int NOT NULL,
	`registration` int NOT NULL,
	`classroom` char(1) NOT NULL,
	CONSTRAINT `Student_id` PRIMARY KEY(`id`),
	CONSTRAINT `registration_UNIQUE` UNIQUE(`registration`)
);
--> statement-breakpoint
CREATE TABLE `Teacher` (
	`id` int NOT NULL,
	`consultation_hours` varchar(40) NOT NULL,
	CONSTRAINT `Teacher_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `Ticket` (
	`id` int AUTO_INCREMENT NOT NULL,
	`project_id` int NOT NULL,
	`assignee_id` int,
	`creator_id` int NOT NULL,
	`title` varchar(45) NOT NULL,
	`description` text,
	`due_date` datetime,
	`column` varchar(15) NOT NULL,
	`created_at` datetime NOT NULL,
	`updated_at` datetime NOT NULL,
	`deleted_at` datetime,
	CONSTRAINT `Ticket_id` PRIMARY KEY(`id`),
	CONSTRAINT `id_UNIQUE` UNIQUE(`id`)
);
--> statement-breakpoint
CREATE TABLE `User` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(45) NOT NULL,
	`email` varchar(45) NOT NULL,
	`password` text NOT NULL,
	`github` varchar(60) NOT NULL,
	`created_at` datetime NOT NULL,
	`updated_at` datetime NOT NULL,
	`deleted_at` datetime,
	CONSTRAINT `User_id` PRIMARY KEY(`id`),
	CONSTRAINT `email_UNIQUE` UNIQUE(`email`)
);
--> statement-breakpoint
ALTER TABLE `GroupMember` ADD CONSTRAINT `GroupMember_student_id_Student_id_fk` FOREIGN KEY (`student_id`) REFERENCES `Student`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `GroupMember` ADD CONSTRAINT `GroupMember_group_id_Group_id_fk` FOREIGN KEY (`group_id`) REFERENCES `Group`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `Group` ADD CONSTRAINT `Group_project_id_Project_id_fk` FOREIGN KEY (`project_id`) REFERENCES `Project`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `Mentor` ADD CONSTRAINT `Mentor_id_User_id_fk` FOREIGN KEY (`id`) REFERENCES `User`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `Repository` ADD CONSTRAINT `Repository_project_id_Project_id_fk` FOREIGN KEY (`project_id`) REFERENCES `Project`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `Student` ADD CONSTRAINT `Student_id_User_id_fk` FOREIGN KEY (`id`) REFERENCES `User`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `Teacher` ADD CONSTRAINT `Teacher_id_User_id_fk` FOREIGN KEY (`id`) REFERENCES `User`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `Ticket` ADD CONSTRAINT `Ticket_project_id_Project_id_fk` FOREIGN KEY (`project_id`) REFERENCES `Project`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `Ticket` ADD CONSTRAINT `Ticket_assignee_id_User_id_fk` FOREIGN KEY (`assignee_id`) REFERENCES `User`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `Ticket` ADD CONSTRAINT `Ticket_creator_id_User_id_fk` FOREIGN KEY (`creator_id`) REFERENCES `User`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `fk_GroupMember_Group1_idx` ON `GroupMember` (`group_id`);--> statement-breakpoint
CREATE INDEX `fk_Group_Project1_idx` ON `Group` (`project_id`);--> statement-breakpoint
CREATE INDEX `fk_Repository_Project1_idx` ON `Repository` (`project_id`);--> statement-breakpoint
CREATE INDEX `fk_Ticket_Project1_idx` ON `Ticket` (`project_id`);--> statement-breakpoint
CREATE INDEX `fk_Ticket_User1_idx` ON `Ticket` (`creator_id`);--> statement-breakpoint
CREATE INDEX `fk_Ticket_User2_idx` ON `Ticket` (`assignee_id`);