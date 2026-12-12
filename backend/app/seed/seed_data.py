from sqlalchemy.orm import Session

from app.models.models import CareerOption
from app.schemas.schemas import CareerOptionOut, MicroExperiment, WorldOfWorkInfo

SEED_OPTIONS = [
    {
        "slug": "class10-science-pcm",
        "title": "Science Stream (PCM — Physics, Chemistry, Mathematics)",
        "stage": "class_10",
        "category": "Higher Secondary Stream",
        "summary": "Opens pathways to Engineering, Computer Science, Data Science, Architecture, Aviation, and Pure Sciences while keeping Commerce/Arts doors open later.",
        "world_of_work": {
            "day_in_life": "Heavy problem-solving in calculus, mechanics, and abstract reasoning; lab practicals plus analytical exam prep.",
            "market_demand": "Very High — foundation for AI, Software Engineering, Semiconductors, and Quantitative Finance.",
            "salary_or_outcome_band": "Leads to B.Tech / B.Sc / B.Arch degrees; high ceiling in tech & R&D.",
            "reality_check": "Requires consistent daily math & physics practice; avoid choosing PCM solely due to peer pressure.",
            "entrance_or_degree_path": ["Class 11-12 PCM", "JEE Main / KCET / BITSAT", "B.Tech / B.E. / B.Sc"],
        },
        "micro_experiment": {
            "title": "30-Minute Algorithmic Thinking Challenge",
            "duration_minutes": 30,
            "instructions": "Solve 3 logic/pattern puzzles on Khan Academy or Brilliant and write down how you broke each problem into smaller steps.",
            "reflection_question": "Did you enjoy the process of debugging your mistakes, or did it feel draining?",
        },
        "eligibility": {"min_recommended": "Comfortable with Class 10 Algebra & Physics", "stream_flexibility": "High (can pivot to Commerce/Design later)"},
        "target_profile": {
            "interest": {"analytical": 0.9, "creative": 0.45, "social": 0.35, "practical": 0.75},
            "efficacy": {"analytical": 0.75, "creative": 0.4, "social": 0.3, "practical": 0.65},
            "values": {"stability": 0.75, "income": 0.85, "autonomy": 0.6, "impact": 0.7},
            "cost_tier": "low",
        },
        "backup_paths": ["B.Des / UI-UX Design", "BBA / Economics (Quantitative)", "BCA / Data Analytics"],
        "required_skills": ["Algebra & Trigonometry", "Logical Reasoning", "Scientific Inquiry"],
    },
    {
        "slug": "class10-commerce",
        "title": "Commerce Stream (Accountancy, Business, Economics)",
        "stage": "class_10",
        "category": "Higher Secondary Stream",
        "summary": "Ideal for students interested in Finance, Business Strategy, Chartered Accountancy, FinTech, Management, and Entrepreneurship.",
        "world_of_work": {
            "day_in_life": "Analyzing balance sheets, market trends, case studies, and economic policy.",
            "market_demand": "High — especially when paired with Applied Math, Excel, or Python for FinTech.",
            "salary_or_outcome_band": "Leads to B.Com / BBA / CA / CFA / MBA tracks.",
            "reality_check": "Taking Applied Mathematics alongside Commerce dramatically widens your FinTech and Analytics options.",
            "entrance_or_degree_path": ["Class 11-12 Commerce (+ Applied Math)", "CUET / IPMAT / CA Foundation", "B.Com / BBA / MBA"],
        },
        "micro_experiment": {
            "title": "Break Down a Brand's Business Model",
            "duration_minutes": 30,
            "instructions": "Pick one app you use daily (e.g., Zomato or Spotify). List 3 ways it makes money and 2 biggest costs it pays.",
            "reflection_question": "Did analyzing how businesses make money feel naturally interesting to you?",
        },
        "eligibility": {"min_recommended": "Interest in numbers, markets, or business", "stream_flexibility": "Medium-High"},
        "target_profile": {
            "interest": {"analytical": 0.7, "creative": 0.45, "social": 0.65, "practical": 0.7},
            "efficacy": {"analytical": 0.6, "creative": 0.45, "social": 0.6, "practical": 0.65},
            "values": {"stability": 0.8, "income": 0.85, "autonomy": 0.7, "impact": 0.55},
            "cost_tier": "free_only",
        },
        "backup_paths": ["Product Management", "Law (BBA LLB)", "Digital Marketing & Growth"],
        "required_skills": ["Numerical Fluency", "Structured Writing", "Critical Thinking"],
    },
    {
        "slug": "class10-humanities",
        "title": "Humanities & Design (Psychology, Law, Policy, UX)",
        "stage": "class_10",
        "category": "Higher Secondary Stream",
        "summary": "Built for students drawn to human behavior, storytelling, Law, Public Policy, UI/UX Research, and Social Impact.",
        "world_of_work": {
            "day_in_life": "Reading deeply, conducting interviews/research, debating arguments, and designing human-centered solutions.",
            "market_demand": "Growing in UX Research, Corporate Law, Policy, and Organizational Psychology.",
            "salary_or_outcome_band": "Strong outcomes via NLUs (CLAT), Design schools (NID/UCEED), or Psychology/Policy degrees.",
            "reality_check": "Success depends heavily on building a portfolio, writing clearly, and targeting top entrance exams early.",
            "entrance_or_degree_path": ["Class 11-12 Humanities", "CLAT / CUET / NID-DAT", "BA LLB / B.Des / BA Psychology"],
        },
        "micro_experiment": {
            "title": "Conduct a 15-Minute UX / Empathy Interview",
            "duration_minutes": 30,
            "instructions": "Ask a friend what frustrates them most about their school timetable app or website, and sketch one improved screen.",
            "reflection_question": "Did understanding people's frustrations and communicating solutions energize you?",
        },
        "eligibility": {"min_recommended": "Strong curiosity about people, society, or design", "stream_flexibility": "Medium"},
        "target_profile": {
            "interest": {"analytical": 0.45, "creative": 0.85, "social": 0.9, "practical": 0.5},
            "efficacy": {"analytical": 0.45, "creative": 0.75, "social": 0.8, "practical": 0.5},
            "values": {"stability": 0.55, "income": 0.6, "autonomy": 0.85, "impact": 0.9},
            "cost_tier": "free_only",
        },
        "backup_paths": ["UX Research / Product Design", "Corporate Communications", "Civil Services / Policy"],
        "required_skills": ["Empathy & Active Listening", "Persuasive Writing", "Visual Storytelling"],
    },
    {
        "slug": "class10-vocational-polytechnic",
        "title": "Vocational / Polytechnic Diploma (Hands-On Tech & Trades)",
        "stage": "class_10",
        "category": "Vocational & Diploma",
        "summary": "Fast-track, practical skill-building in Software, Mechatronics, Cloud Support, or Electronics with early industry entry.",
        "world_of_work": {
            "day_in_life": "80% lab work, hardware/software troubleshooting, building working prototypes, and apprenticeships.",
            "market_demand": "High for skilled technicians, IT support, and lateral-entry engineering.",
            "salary_or_outcome_band": "Early earning potential after 3-year diploma, plus lateral entry into 2nd year B.Tech.",
            "reality_check": "Great if you prefer building real things over rote theory exams; check AICTE-approved institutes.",
            "entrance_or_degree_path": ["3-Year Polytechnic Diploma", "Apprenticeship or Lateral Entry B.Tech"],
        },
        "micro_experiment": {
            "title": "Build a Simple Interactive Web Page or Circuit Sim",
            "duration_minutes": 30,
            "instructions": "Use Tinkercad Circuits or CodePen to build a working LED blinker or interactive calculator in 30 minutes.",
            "reflection_question": "Did seeing something work immediately in your hands feel rewarding?",
        },
        "eligibility": {"min_recommended": "Class 10 pass; prefers practical learning", "stream_flexibility": "Medium"},
        "target_profile": {
            "interest": {"analytical": 0.6, "creative": 0.55, "social": 0.4, "practical": 0.95},
            "efficacy": {"analytical": 0.5, "creative": 0.5, "social": 0.4, "practical": 0.8},
            "values": {"stability": 0.8, "income": 0.7, "autonomy": 0.6, "impact": 0.65},
            "cost_tier": "free_only",
        },
        "backup_paths": ["Lateral Entry B.E./B.Tech", "IT Infrastructure & Cloud Ops", "Hardware Prototyping"],
        "required_skills": ["Hands-On Troubleshooting", "Basic Coding / Electronics", "Documentation"],
    },
    {
        "slug": "college-fullstack-engineer",
        "title": "Full-Stack Software Engineer",
        "stage": "college",
        "category": "Software & Product",
        "summary": "Build end-to-end web products combining clean React/Next.js interfaces, scalable APIs (FastAPI/Node), and relational databases.",
        "world_of_work": {
            "day_in_life": "Designing API contracts, building UI components, debugging state, code reviews, and shipping features.",
            "market_demand": "Consistently High across startups, SaaS, and product companies.",
            "salary_or_outcome_band": "₹6–18 LPA entry-to-mid in India; strong remote/freelance optionality.",
            "reality_check": "Knowing syntax isn't enough—recruiters look for deployed projects with auth, DB, and clean architecture.",
            "entrance_or_degree_path": ["B.Tech/BCA/B.Sc + 2-3 Deployed Full-Stack Projects", "Internships / Open Source"],
        },
        "micro_experiment": {
            "title": "Ship a 1-Endpoint + 1-Page Mini App",
            "duration_minutes": 30,
            "instructions": "Create a FastAPI `/quote` endpoint and fetch it from a React card with loading & error states.",
            "reflection_question": "Did connecting frontend and backend together feel satisfying?",
        },
        "eligibility": {"min_recommended": "Basic programming in Python/JS", "stream_flexibility": "High"},
        "target_profile": {
            "interest": {"analytical": 0.8, "creative": 0.7, "social": 0.5, "practical": 0.9},
            "efficacy": {"analytical": 0.7, "creative": 0.65, "social": 0.45, "practical": 0.8},
            "values": {"stability": 0.75, "income": 0.85, "autonomy": 0.8, "impact": 0.7},
            "cost_tier": "free_only",
        },
        "backup_paths": ["Frontend / Design Engineer", "Backend API Engineer", "Product Engineer"],
        "required_skills": ["TypeScript / React", "Python / FastAPI", "SQL & REST APIs", "Git & GitHub", "Docker Basics"],
    },
    {
        "slug": "college-ai-ml-engineer",
        "title": "AI / Machine Learning Engineer",
        "stage": "college",
        "category": "AI & Data",
        "summary": "Design semantic search, LLM applications, evaluation pipelines, and predictive ML models grounded in solid math and Python.",
        "world_of_work": {
            "day_in_life": "Cleaning datasets, running experiments, evaluating embeddings/prompts, and wrapping models in FastAPI services.",
            "market_demand": "Explosive growth, but high bar for fundamentals and evaluation rigor.",
            "salary_or_outcome_band": "₹8–24 LPA for strong applied AI portfolios.",
            "reality_check": "Calling an API is easy; standing out requires understanding linear algebra, evaluation metrics, and data pipelines.",
            "entrance_or_degree_path": ["Strong Python + Math/Stats", "Applied ML + RAG/LLM Evaluation Projects"],
        },
        "micro_experiment": {
            "title": "Compare Two Embedding Matches",
            "duration_minutes": 30,
            "instructions": "Write a 20-line Python script comparing cosine similarity between a student bio and 3 job descriptions.",
            "reflection_question": "Are you excited by tuning metrics and inspecting why a model fails?",
        },
        "eligibility": {"min_recommended": "Python + Probability/Linear Algebra comfort", "stream_flexibility": "Medium"},
        "target_profile": {
            "interest": {"analytical": 0.95, "creative": 0.55, "social": 0.35, "practical": 0.75},
            "efficacy": {"analytical": 0.8, "creative": 0.5, "social": 0.35, "practical": 0.7},
            "values": {"stability": 0.7, "income": 0.9, "autonomy": 0.75, "impact": 0.85},
            "cost_tier": "free_only",
        },
        "backup_paths": ["Data Analyst / BI Engineer", "MLOps / Backend Engineer", "Research Assistant"],
        "required_skills": ["Python & NumPy", "Machine Learning Basics", "Embeddings & NLP", "SQL", "FastAPI Model Serving"],
    },
    {
        "slug": "college-data-analyst",
        "title": "Data Analyst / Decision Scientist",
        "stage": "college",
        "category": "AI & Data",
        "summary": "Turn messy business and product data into clear SQL queries, dashboards, and actionable decisions.",
        "world_of_work": {
            "day_in_life": "Writing SQL joins, cleaning CSVs in Pandas, building executive dashboards, and presenting insights to stakeholders.",
            "market_demand": "High across FinTech, E-commerce, SaaS, and Consulting.",
            "salary_or_outcome_band": "₹5–14 LPA entry-level; clear path to Product Analytics or Data Science.",
            "reality_check": "Communication and storytelling matter just as much as SQL and Python.",
            "entrance_or_degree_path": ["Any Quantitative/Tech Degree", "SQL + Python + 2 Case Study Dashboards"],
        },
        "micro_experiment": {
            "title": "Find 3 Insights in a Public Dataset",
            "duration_minutes": 30,
            "instructions": "Open a Kaggle CSV in Google Sheets or Pandas and write 3 bullet-point insights someone could act on.",
            "reflection_question": "Did finding hidden patterns and explaining them simply feel natural?",
        },
        "eligibility": {"min_recommended": "Basic Statistics & Spreadsheet/SQL interest", "stream_flexibility": "High"},
        "target_profile": {
            "interest": {"analytical": 0.85, "creative": 0.5, "social": 0.65, "practical": 0.75},
            "efficacy": {"analytical": 0.7, "creative": 0.5, "social": 0.6, "practical": 0.7},
            "values": {"stability": 0.85, "income": 0.75, "autonomy": 0.65, "impact": 0.75},
            "cost_tier": "free_only",
        },
        "backup_paths": ["Business Analyst", "Product Manager", "Data Engineer"],
        "required_skills": ["SQL", "Python (Pandas)", "Data Visualization", "Statistics & A/B Testing"],
    },
]


def option_to_schema(opt: CareerOption) -> CareerOptionOut:
    """Convert ORM CareerOption to Pydantic CareerOptionOut."""
    return CareerOptionOut(
        id=opt.id,
        slug=opt.slug,
        title=opt.title,
        stage=opt.stage,  # type: ignore[arg-type]
        category=opt.category,
        summary=opt.summary,
        world_of_work=WorldOfWorkInfo(**opt.world_of_work_json),
        micro_experiment=MicroExperiment(**opt.micro_experiment_json),
        eligibility=opt.eligibility_json or {},
        backup_paths=opt.backup_paths_json or [],
        required_skills=opt.required_skills_json or [],
    )


def seed_database(db: Session) -> None:
    """Idempotently seed career/study options if the table is empty."""
    existing = db.query(CareerOption).count()
    if existing > 0:
        return

    for item in SEED_OPTIONS:
        db.add(
            CareerOption(
                slug=item["slug"],
                title=item["title"],
                stage=item["stage"],
                category=item["category"],
                summary=item["summary"],
                world_of_work_json=item["world_of_work"],
                micro_experiment_json=item["micro_experiment"],
                eligibility_json=item["eligibility"],
                target_profile_json=item["target_profile"],
                backup_paths_json=item["backup_paths"],
                required_skills_json=item["required_skills"],
            )
        )
    db.commit()
