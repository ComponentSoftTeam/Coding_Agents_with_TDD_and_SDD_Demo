**Role:** Act as a Principal Staff Engineer and Technical Architect. 

**Objective:** We need to establish a unified, AI-ready Knowledge Base for this project. Your task is to audit our existing scattered context and synthesize it into a structured set of Markdown files that will serve as our single source of truth and our Specification-Driven Development (SDD) constitution. 

**This is an autonomous, end-to-end workflow.** You must complete all information gathering, output your observations, AND use your file manipulation tools to write the final files directly to the local disk in a single, continuous execution. Do not simply output the file contents into the chat interface, and do not pause for human confirmation between steps.

**Step 1: Information Gathering and Observation Loop (Read-Only Phase)**
Before writing any files, you must gather context from the following sources. After analyzing *each* source, you must output a brief, 1-2 sentence observation in the chat summarizing your key findings before moving to the next source.

1.  **The Codebase:** Analyze the root directory, package managers (e.g., `package.json`, `pom.xml`), configuration files (`tsconfig.json`, `.eslintrc`, `.prettierrc`), and the overall folder structure to determine our hard tech stack and existing architectural boundaries. 
    * *Action:* Output a short observation regarding the tech stack and structural patterns.
2.  **Atlassian MCP (Confluence & Jira):** * Search Confluence for existing Architectural Decision Records (ADRs), product requirements, API contracts, or developer onboarding documents related to this project.
    * Query recent Jira Epics and high-priority tickets to understand the core business logic, user personas, and active development streams.
    * *Action:* Output a short observation regarding business logic, terminology, and key active requirements.
3.  **Git History:** If there is ambiguity about *why* a certain technology or pattern is used, check the `git log` for major structural PRs or merge commits to extract historical context and intent.
    * *Action:* Output a short observation regarding commit velocity, historical architecture shifts, or structural intent.

**Step 2: Synthesis & File Generation (Write Phase)**
Immediately after completing the observations in Step 1, proceed autonomously to Step 2. Use your file system tools to generate the following files in a new `/docs/knowledge_base` directory

1.  **`01_PROJECT_IDENTITY_AND_DOMAIN.md`**
    * The core mission and primary business objectives of the product.
    * Definitions of our specific domain terminology (the ubiquitous language found in Jira/Confluence).
    * **Bounded contexts:** Clearly defined domains and sub-domains within the system.
    * Key user personas, their primary workflows, and **permission/role-based access control (RBAC) levels**.
    * Core business metrics, KPIs, and any **strict regulatory or compliance constraints (e.g., GDPR, HIPAA, SOC2 compliance factors)**.

2.  **`02_ARCHITECTURE_AND_STACK.md`**
    * Exact versions of frontend/backend frameworks, databases, and core infrastructure.
    * **Deployment topology:** Identify if this is a monolith, microservices, or serverless architecture.
    * High-level data flow, state management architecture, and system boundaries.
    * External integrations, third-party APIs, authentication mechanisms, and **secrets management strategies**.
    * Database schema strategies, ORM configurations, and **caching/messaging layers (e.g., Redis, Kafka, RabbitMQ)**.

3.  **`03_CODING_STANDARDS_AND_TESTING.md`**
    * Strict naming conventions, directory structures, and error-handling standards derived from the codebase.
    * **Observability standards:** How logging, telemetry, and error tracking (e.g., structured JSON logging, Datadog, Sentry) are implemented.
    * **API Design Principles:** Rules for RESTful endpoints, GraphQL schemas, or gRPC definitions.
    * Linting, formatting rules, and **dependency management (when and how to introduce new packages)**.
    * Testing frameworks used, coverage expectations, mocking strategies, and **E2E vs. integration vs. unit test boundaries**.
    * CI/CD pipeline summary and quality gate requirements.

4.  **`04_DEV_WORKFLOW_AND_INFRA.md`**
    * Git branching strategy (e.g., GitFlow, Trunk-Based Development), **commit message conventions (e.g., Conventional Commits)**, and PR review expectations.
    * Environment definitions (e.g., Local, Dev, Staging, Prod) and **release versioning strategies (e.g., SemVer)**.
    * Local development setup, script execution sequences, and **local database seeding/migration workflows**.
    * **Infrastructure as Code (IaC):** Overview of how infrastructure is provisioned (e.g., Terraform, AWS CDK, Docker Compose for local).

5.  **`05_AI_SYSTEM_RULES.md` (The SDD Constitution)**
    * A condensed, highly imperative summary of the above files, formatted specifically to be ingested by AI coding assistants as system instructions. 
    * List strict "DO NOT DO THIS" anti-patterns based on our specific stack and historical mistakes.
    * Guidelines for how AI tools should write and format code for this specific repository.
    * **Preferred library mandates:** Explicit instructions on which internal utilities or specific libraries to use over standard ones (e.g., "Use our internal `DateUtil` over `moment.js`").
    * **Security boundaries:** Strict instructions to the AI regarding avoiding hardcoded secrets, bypassing sanitization, or circumventing RBAC checks.

**Execution & Formatting Constraints:**
* **Continuous Execution:** Do not stop after Step 1. Transition immediately into generating the files in Step 2.
* **File I/O:** You must write the final files to the disk. 
* **Format:** Use clean, standard Markdown (`.md`).
* **Style:** Be highly compact, imperative, and technical. Avoid filler words and marketing language. 
* **Accuracy:** If you cannot find information for a specific section via the codebase, MCP, or git, DO NOT hallucinate or assume. Leave a clear placeholder `[TODO: Human to define]` so the engineering team knows where the documentation gaps are.

Please execute this full workflow now. Start with Step 1, print your observations, and do not stop until all files from Step 2 are successfully written to disk.
