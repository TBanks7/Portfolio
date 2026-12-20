export type Slug =
  | "credit-card-fraud"
  | "climate-clustering"
  | "footystats"
  | "ecovision"
  | "player-radar"
  | "sales-dashboard"
  | "british-airways-reviews"
  | "billionaire-wealth"
  | "gym-database";

export type Key = { colour: 0 | 1 | 2 | 3; label: string };

export type Project = {
  slug: Slug;
  title: string;
  tools: string[];
  /** One sentence: the thing the analysis found. */
  finding: string;
  /** What a single dot stands for on the home page. */
  dot: string;
  key: Key[];
  data: string;
  when?: string;
  links: { label: string; href: string }[];
  /**
   * Set when the repository was written by someone else. The project page then
   * shows the credit under the title. Remove it if you worked on the original.
   */
  credit?: { name: string; href: string };
  sections: { heading: string; body: string[] }[];
};

const gh = (repo: string) => ({ label: "Code on GitHub", href: `https://github.com/TBanks7/${repo}` });


export const projects: Project[] = [
  {
    slug: "credit-card-fraud",
    title: "Credit card fraud detection",
    tools: ["Python", "scikit-learn"],
    finding: "One payment in 579 is fraud. The best of four unsupervised detectors still missed two thirds of it.",
    dot: "Each dot is one card payment, drawn at the true ratio.",
    key: [
      { colour: 0, label: "Genuine" },
      { colour: 1, label: "Fraud" },
    ],
    data: "284,807 card payments made in Europe over two days in 2013, 492 of them fraudulent (ULB, Kaggle)",
    when: "Fall 2024",
    links: [gh("Anomaly-Detection-in-Credit-Card-Fraud-Transactions")],
    sections: [
      {
        heading: "The question",
        body: [
          "When fraud is 0.17% of all payments, a model that approves everything is 99.8% accurate and useless. I wanted to know which unsupervised method copes best with that imbalance, so I judged each one on precision and recall for the fraud class only.",
        ],
      },
      {
        heading: "What I did",
        body: [
          "I standardised every feature, split the data 80/20 while keeping the fraud ratio intact, and compared Isolation Forest, Local Outlier Factor, DBSCAN and One-Class SVM. The expected share of outliers was set to the real fraud rate.",
        ],
      },
      {
        heading: "What it shows",
        body: [
          "Isolation Forest gave the best balance: about a third of its alerts were real fraud, and it caught about a third of all fraud. One-Class SVM caught more, but only 7 in every 100 of its alerts were right. DBSCAN flagged so much that its perfect recall means nothing, and Local Outlier Factor found no fraud at all.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "Missing two thirds of fraud is not good enough to run on its own. I would use Isolation Forest as one signal inside a supervised model trained on the labels, and choose the alert threshold from the cost of a missed fraud against the cost of a blocked customer.",
          "The scores above come from my coursework report. The linked repository is a fork of realpauly's write-up of the same assignment, so its figures differ slightly.",
        ],
      },
    ],
  },
  {
    slug: "climate-clustering",
    title: "NASA climate clustering",
    tools: ["Python", "scikit-learn"],
    finding: "Told nothing about geography, k-means splits the world's land into three climates that line up on a map.",
    dot: "Each dot is an equal share of the world's land, about 230,000 km².",
    key: [
      { colour: 0, label: "Cold and seasonal" },
      { colour: 1, label: "Hot and dry" },
      { colour: 2, label: "Warm and wet" },
    ],
    data: "NASA POWER climate normals for 2001 to 2025, at 579 evenly spaced points on land",
    links: [{ label: "NASA POWER data", href: "https://power.larc.nasa.gov" }],
    sections: [
      {
        heading: "The question",
        body: [
          "If you describe a place only by its weather, do the natural groups match the climate regions we already know?",
        ],
      },
      {
        heading: "The method",
        body: [
          "Each point is described by six averages: temperature, the gap between its warmest and coldest month, rainfall, humidity, wind and sunlight. The values are scaled so no single unit dominates, then grouped with k-means. Latitude and longitude are left out on purpose.",
          "The number of groups comes from the silhouette score, which measures how clearly separated the groups are. It peaks at three.",
        ],
      },
      {
        heading: "What it shows",
        body: [
          "The map redraws itself: a cold belt across the north, a dry band through the Sahara, the Middle East and Australia, and the wet tropics between them. Seasonality does much of the work. Cold regions swing 34°C between their warmest and coldest months, the wet tropics only 7°C.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "Three groups is a coarse view. The UK and Siberia land in the same one, and the silhouette score of 0.40 says the borders are soft. Monthly patterns instead of yearly averages would separate monsoon climates from steady rain.",
          "This page reruns the method on fresh NASA data. The script is in this site's repository.",
        ],
      },
    ],
  },
  {
    slug: "footystats",
    title: "FootyStats",
    tools: ["R", "Shiny", "ggplot2"],
    finding: "An app for comparing players across Europe's five biggest leagues, on any two statistics you choose.",
    dot: "Each dot is one of the 579 outfield players with the most minutes, 2023-24.",
    key: [
      { colour: 0, label: "Midfielders and defenders" },
      { colour: 1, label: "Forwards and wingers" },
    ],
    data: "Player statistics for the 2023-24 season in the big five European leagues (FBref, through worldfootballR)",
    when: "Spring 2024",
    links: [
      { label: "Open the app", href: "https://tbanks7.shinyapps.io/FootyStats/" },
      gh("FootyStats"),
    ],
    sections: [
      {
        heading: "The question",
        body: [
          "Football statistics are easy to find and hard to compare. I wanted one place where a coach, an analyst or a fan could put players side by side without opening a spreadsheet.",
        ],
      },
      {
        heading: "What I built",
        body: [
          "A Shiny app in R that loads a full season from FBref, lets you compare up to four players, and has a plot builder where you pick any two numeric columns and see every player at once. It was my term project for Programming with R.",
        ],
      },
      {
        heading: "What it shows",
        body: [
          "The chart above is the app's plot builder set to expected goals and progressive carries. Expected goals measures the quality of chances a player gets; progressive carries measures how often they run the ball towards goal. Finishers such as Harry Kane sit far right, dribblers such as Khvicha Kvaratskhelia sit high, and very few players are both.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "Season totals reward players who play the most. Rates per 90 minutes would be fairer to substitutes and to anyone who was injured.",
        ],
      },
    ],
  },
  {
    slug: "ecovision",
    title: "EcoVision",
    tools: ["Python", "TensorFlow", "Next.js"],
    finding: "Photograph a piece of rubbish and find out which bin it belongs in. The model learned from 5,257 labelled photos.",
    dot: "Each dot is about nine training photos.",
    key: [
      { colour: 0, label: "Can be recycled or composted" },
      { colour: 1, label: "Goes to landfill" },
    ],
    data: "5,257 photos of waste, sorted into the four bins used on campus",
    when: "November 2024",
    links: [gh("EcoVision")],
    sections: [
      {
        heading: "The question",
        body: [
          "Recyclable waste often ends up in the wrong bin because people are unsure. Could a phone camera settle it in a second?",
        ],
      },
      {
        heading: "What we built",
        body: [
          "Two of us built EcoVision at a Trent University hackathon. We assembled a dataset around the university's own four bins, trained an image classifier in TensorFlow, and put it behind a Next.js interface. It reached 94% accuracy on our hackathon data.",
        ],
      },
      {
        heading: "What the data shows",
        body: [
          "The classes are uneven. There are almost three photos of paper for every photo of landfill waste, so a model can score well overall while being weakest on the bin where mistakes matter.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "One accuracy number hides that imbalance. The next step is to report recall for each bin, and to test on photos taken in real kitchens and corridors instead of photos from the same source as the training set.",
        ],
      },
    ],
  },
  {
    slug: "player-radar",
    title: "Footballer radar charts",
    tools: ["Python", "pandas", "matplotlib"],
    finding: "Martinelli and Rashford were one goal apart in 2022-23. Their shapes show two very different players.",
    dot: "The dots trace each player's profile across 11 statistics.",
    key: [
      { colour: 0, label: "Gabriel Martinelli" },
      { colour: 1, label: "Marcus Rashford" },
    ],
    data: "Premier League player statistics, 2022-23 (FBref)",
    when: "May 2023",
    links: [gh("Footballers-Comparison-Rader-Chart")],
    sections: [
      {
        heading: "The question",
        body: [
          "Both played on the left, both had 5 assists, and they scored 15 and 16 goals. If the headline numbers match, what actually separates them?",
        ],
      },
      {
        heading: "What I did",
        body: [
          "I loaded the league's player table into pandas, renamed the columns into plain English, picked 11 attacking statistics, and gave each axis its own range so that goals and carries could share one chart.",
        ],
      },
      {
        heading: "What it shows",
        body: [
          "Rashford was the finisher, with chances worth 13.6 expected goals against 9.3. Martinelli was the one moving the ball: 124 progressive carries to 77, and chances created worth nearly three times as many expected assists.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "Each axis is stretched around these two players, so small gaps look large. The shape is good for spotting a style and poor for judging size, which is why the table sits beside it.",
        ],
      },
    ],
  },
  {
    slug: "sales-dashboard",
    title: "Sales performance dashboard",
    tools: ["SQL", "Power BI"],
    finding: "Every month of year one missed its budget. In year two, sales more than doubled and beat budget in 8 months of 12.",
    dot: "Each dot is about $38,000 of online sales, stacked by month.",
    key: [
      { colour: 0, label: "Met budget" },
      { colour: 1, label: "Missed budget" },
    ],
    data: "58,168 online sales lines for a bicycle retailer, with monthly budgets (AdventureWorks sample data)",
    when: "September 2024",
    links: [gh("Sales-Performance-Dashboard-Using-Power-BI-and-SQL")],
    sections: [
      {
        heading: "The question",
        body: [
          "A sales team had only static reports. They needed to see sales by customer, product and city, and how each month compared with its budget.",
        ],
      },
      {
        heading: "The method",
        body: [
          "SQL views clean the source tables into a star schema: two fact tables for sales and budget, surrounded by customer, product and calendar dimensions. Power BI reads that model, with filters for year, month, city and category.",
        ],
      },
      {
        heading: "What it shows",
        body: [
          "Year one brought in $5.8 million and never reached budget. Year two brought in $16.4 million against a budget of $15.3 million. Bikes are 95% of revenue across both years, so accessories and clothing barely move the total.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "The budget is identical in both years, so year one's misses may say more about the budget than about the team. A target based on the previous year would be a fairer test.",
        ],
      },
    ],
  },
  {
    slug: "british-airways-reviews",
    title: "British Airways reviews",
    tools: ["Tableau", "Tableau Prep"],
    finding: "A third of reviewers gave the airline 1 out of 10. The low score for entertainment turned out to be a data problem.",
    dot: "Each dot is about two reviews, stacked by rating from 1 to 10.",
    key: [
      { colour: 1, label: "Rated 1 out of 10" },
      { colour: 0, label: "Every other rating" },
    ],
    data: "1,324 customer reviews from March 2016 to October 2023 (Kaggle)",
    when: "September 2024",
    links: [gh("British-Airways-Reviews-Dashboard-using-Tableau")],
    sections: [
      {
        heading: "The question",
        body: [
          "Where is the airline losing its passengers, and does it depend on the aircraft, the cabin or the kind of trip?",
        ],
      },
      {
        heading: "The method",
        body: [
          "The reviews are joined to a country table and shown in a Tableau dashboard. One control switches every chart between overall rating, cabin staff, entertainment, food, ground service, seat comfort and value.",
        ],
      },
      {
        heading: "What it shows",
        body: [
          "The dashboard puts entertainment last, at 1.4 out of 5. In the raw file, 457 reviewers left it blank, and those blanks are stored as minus one. Leave them out and entertainment rises to 2.7, and food and drink becomes the weakest area.",
          "The average rating has also slipped, from 4.6 out of 10 in 2017 to 2.6 in 2023.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "People who write reviews are usually very happy or very unhappy, so these scores describe reviewers and not all passengers. Recent years also have fewer reviews.",
        ],
      },
    ],
  },
  {
    slug: "billionaire-wealth",
    title: "Billionaire wealth",
    tools: ["R", "ggplot2"],
    finding: "A country's GDP, tax revenue and prices explain 0.3% of the difference between billionaires' fortunes.",
    dot: "Each dot is one of the 579 richest people in 2023. Fortune is on a log scale.",
    key: [
      { colour: 0, label: "Men" },
      { colour: 1, label: "Women" },
    ],
    data: "2,591 billionaires matched with economic indicators for their country, 2023 (Forbes, through Kaggle)",
    when: "2024",
    links: [gh("Exploring-the-Dynamics-of-Billionaire-Wealth-and-Economic-Indicators-with-R-for-Statistical-Analysis")],
    sections: [
      {
        heading: "The question",
        body: ["Do richer countries make richer billionaires, or does it come down to the industry?"],
      },
      {
        heading: "The method",
        body: [
          "The original study cleans the data in R, describes it by industry, region and gender, and fits a multiple regression of wealth on GDP, tax revenue and consumer prices, with diagnostic tests of its assumptions. The charts here are recalculated from the same file.",
        ],
      },
      {
        heading: "What it shows",
        body: [
          "The economic indicators explain almost nothing about the size of a fortune. Technology holds the most wealth in total, although finance and manufacturing have more billionaires. Women are 12% of the full list.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "Everyone here is already a billionaire, so the data cannot say what helps people become one. A few enormous fortunes also break the regression's assumption of normal errors, and modelling the logarithm of wealth would suit it better.",
        ],
      },
    ],
  },
  {
    slug: "gym-database",
    title: "Gym membership database",
    tools: ["SQL", "MySQL", "Python"],
    finding: "Six tables and five links hold everything a gym needs to know about who trains, when, and with whom.",
    dot: "Each row of dots is a database column.",
    key: [
      { colour: 0, label: "Column" },
      { colour: 1, label: "Link to another table" },
    ],
    data: "A schema designed around the Trent Athletics Centre",
    when: "2024",
    links: [gh("Gym-Membership-Management-System-Using-SQL-and-Python")],
    sections: [
      {
        heading: "The question",
        body: [
          "A gym has to track members, plans, trainers, classes and attendance. How do you store that once, without repeating a trainer's phone number on every class?",
        ],
      },
      {
        heading: "The method",
        body: [
          "The schema is normalised to third normal form, so each fact lives in one place. Foreign keys stop attendance being recorded for a member or class that doesn't exist. Python creates the tables, checks each insert and stores passwords as hashes.",
        ],
      },
      {
        heading: "What it shows",
        body: [
          "Attendance is the table that earns its keep. It joins members to classes, so questions such as which class is busiest or who has stopped coming become a single query.",
        ],
      },
      {
        heading: "Limits",
        body: [
          "The schema has no table for payments and no limit on class size. Both would be the first additions before a gym could run on it.",
        ],
      },
    ],
  },
];

export const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p])) as Record<Slug, Project>;
