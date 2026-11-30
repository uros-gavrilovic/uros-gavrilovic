import { GalleryImage, Project } from '../model/model';

const PLACEHOLDER_GALLERY: readonly GalleryImage[] = [
	{ src: 'images/project/placeholder/placeholder-1.svg', alt: 'Placeholder images' },
	{ src: 'images/project/placeholder/placeholder-2.svg', alt: 'Placeholder images' },
	{ src: 'images/project/placeholder/placeholder-3.svg', alt: 'Placeholder images' },
];

export const PROJECTS: readonly Project[] = [
	{
		slug: 'faculty-flow',
		name: 'Faculty Flow',
		shortDescription:
			'Full-stack microservice-based scheduling and reservation system with async inter-service messaging and a JWT-secured API gateway.',
		longDescription: [
			'Faculty Flow is a scheduling and reservation system built as a set of Spring Boot microservices. The project is a multi-module Maven project with a shared core library.',
			'Data is persisted in a single PostgreSQL container that’s split in multiple schemas, each owned by a microservice. The database layer is setup by Flyway migration scripts.',
			'I tested the controller, entity and service layers using JUnit and Mockito testing libraries.',
			'The services talk to each other asynchronously through Kafka, and every request comes in through a Spring Cloud Gateway that checks its JWT before passing it on. Everything is containerized with Docker.',
		],
		tech: ['Java', 'Spring Boot', 'Hibernate', 'PostgreSQL', 'Spring Cloud Gateway', 'Kafka', 'Docker', 'JUnit', 'Spring Security'],
		icon: 'calendar',
		cover: 'images/project/faculty-flow/cover.webp',
		href: 'https://github.com/uros-gavrilovic/faculty-flow',
		gallery: [
			{ src: 'images/project/faculty-flow/calendar.png', alt: 'Scheduler' },
			{ src: 'images/project/faculty-flow/reservation.png', alt: 'Reservation request' },
			{ src: 'images/project/faculty-flow/login.png', alt: 'Login page' },
		],
	},
	{
		slug: 'wajfinder',
		name: 'WajFinder',
		shortDescription:
			'Dijkstra-based route finder between cities, weighing distance against danger and resource cost, with a graph database behind it.',
		longDescription: [
			'WajFinder is a small utility app that finds routes between cities. It uses practice-proven popular pathfinding algorithm called Djikstra’s algorithm to find the shortest path between nodes.',
			'It’s written in Clojure, a Java based functional programming language. It stores the nodes in a Neo4j graph database which is accessed and queried with Cypher.',
			'Started out as an idea on finding a way how to quickly traverse my favourite game’s (DayZ) map. Since I was learning Clojure at the time and always found graph databases fascinating (although never had the actual good use-case for them until now), I figured "why not?" and decided attempt building an app that does just that!',
			'The project could be further enhanced with algorithms (such as A*) and smarter route planning that considers available resources (proximity to water wells) and safety risk weights (bandit attacks based on the road taken).',
		],
		tech: ['Clojure', 'Neo4j', 'Cypher', 'Docker'],
		icon: 'compass',
		cover: 'images/project/wajfinder/cover.webp',
		href: 'https://github.com/uros-gavrilovic/wajfinder',
		gallery: [
			{ src: 'images/project/wajfinder/graph.png', alt: 'Graph' },
			{ src: 'images/project/wajfinder/postman.png', alt: 'Postman request' },
			{ src: 'images/project/wajfinder/shortest-path.png', alt: 'Shortest path queried' },
		],
	},
	{
		slug: 'templatron',
		name: 'Templatron',
		shortDescription:
			'Lightweight micro-service that generates dynamic PDF documents from templates on demand, later adopted internally for business use.',
		longDescription: [
			'Templatron is a lightweight microservice that turns templates into dynamic PDF documents on demand.',
			'Templates are written in Thymeleaf and rendered to PDF with wkhtmltopdf, behind a small Spring service.',
			'While working on documentation for my faculty projects, I found myself repeatedly copying and editing almost identical Word documents. Most of them differed only in a few labels or paragraphs, so I thought: why not automate this? That idea led me to build a template generator that takes a template name and a data model and produces a ready-to-use PDF’s.',
			'Eventually, I shared the idea with my colleagues at work. As a company developing a document management system, we immediately saw how useful it could be beyond my original use case, and the idea evolved into an internal tool for our DMS.',
		],
		tech: ['Spring', 'Thymeleaf', 'wkhtmltopdf', 'Postman'],
		icon: 'file-text',
		cover: 'images/project/templatron/cover.webp',
		gallery: [
			{ src: 'images/project/templatron/showcase.gif', alt: 'Showcase of template generation' }
		]
	},
	{
		slug: 'hevi',
		name: 'Hevi (In Progress)',
		shortDescription:
			'Fitness center management web and phone-native app. Keeps track of memberships for both employees and members and allows creation of custom workout plans. ',
		longDescription: [
			'Hevi is a multi-platform app for running a successful fitness center: an Angular web app for trainers, a React Native mobile app for members, and a common Spring back-end.',
			'Angular web-app allows trainers and employees to keep track of memberships and key performance indicators - membership count, attendance, financial etc. Trainers can create custom made workout plans for each member.',
			'React Native mobile offers members to easily check-in, log their workouts and have progress statistics all in one place. Trainees can view the workout plans given to them by their trainers or simply create their own.',
			'The back end keeps its data in PostgreSQL, queried with jOOQ and migrated with Flyway, and is covered by tests.',
			'Back-end is written in Java 25 in Spring Boot framework. It stores data in PostgreSQL, queried both by Hibernate ORM and jOOQ and migrated with Flyway. Unit tests are written using JUnit and Mockito.',
			'This project started out as a huge passion project of mine. It allowed me to combine my two biggest hobbies - software development and fitness. There are many implementation of previous system on my GitHub (such as FitMaster and FitnessMaster) but I’ve decided to start this one from scratch, refine and expand the application based on the latest feedback and insights, incorporating the needs and requirements of fitness centers that have expressed interest in adopting it.',
			'Previously this project has been a huge bite for me - I’ve had big ideas and knowledge to implement functionalities but never had the actual time or the man-power to carry it all on my own. Well, until AI came along - now’s the time!',
			'There are couple of ideas that I’m considering to add in the future - such as integration with fitness devices to log exercise data and Google calendar to allow easier workout scheduling',
		],
		tech: ['Spring', 'Angular', 'React Native', 'PostgreSQL', 'jOOQ', 'Flyway'],
		icon: 'dumbbell',
		// href: 'https://github.com/uros-gavrilovic/hevi',
		// gallery: PLACEHOLDER_GALLERY,
	},
];
