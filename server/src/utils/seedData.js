require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');
const User = require('../models/User');
const Blog = require('../models/Blog');
const Category = require('../models/Category');
const Tag = require('../models/Tag');
const Comment = require('../models/Comment');
const Like = require('../models/Like');
const Bookmark = require('../models/Bookmark');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected for seeding');
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Blog.deleteMany({}),
      Category.deleteMany({}),
      Tag.deleteMany({}),
      Comment.deleteMany({}),
      Like.deleteMany({}),
      Bookmark.deleteMany({}),
    ]);

    // ─── Users ────────────────────────────────────────────────────────────
    console.log('Creating users...');
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@blog.com',
        username: 'admin',
        password: 'admin123',
        role: 'admin',
        isVerified: true,
        bio: 'Platform administrator and tech enthusiast. I manage this blog platform and write about technology and innovation.',
        socialLinks: {
          website: 'https://blogplatform.com',
          twitter: 'https://twitter.com/admin',
          github: 'https://github.com/admin',
        },
      },
      {
        name: 'John Doe',
        email: 'john@blog.com',
        username: 'johndoe',
        password: 'john123',
        isVerified: true,
        bio: 'Full-stack developer passionate about React, Node.js, and building beautiful web experiences. Coffee enthusiast ☕',
        socialLinks: {
          website: 'https://johndoe.dev',
          twitter: 'https://twitter.com/johndoe',
          github: 'https://github.com/johndoe',
          linkedin: 'https://linkedin.com/in/johndoe',
        },
      },
      {
        name: 'Jane Smith',
        email: 'jane@blog.com',
        username: 'janesmith',
        password: 'jane123',
        isVerified: true,
        bio: 'UI/UX designer turned developer. I write about design systems, accessibility, and the intersection of design and code.',
        socialLinks: {
          website: 'https://janesmith.design',
          twitter: 'https://twitter.com/janesmith',
          linkedin: 'https://linkedin.com/in/janesmith',
        },
      },
    ]);

    const [admin, john, jane] = users;

    // Set up follow relationships
    admin.followers.push(john._id, jane._id);
    admin.following.push(john._id);
    john.followers.push(admin._id, jane._id);
    john.following.push(admin._id, jane._id);
    jane.followers.push(john._id);
    jane.following.push(admin._id, john._id);
    await Promise.all([admin.save(), john.save(), jane.save()]);

    // ─── Categories ───────────────────────────────────────────────────────
    console.log('Creating categories...');
    const categories = await Category.create([
      { name: 'Technology', description: 'Latest in tech, programming, and software development', image: '' },
      { name: 'Design', description: 'UI/UX design, visual arts, and creative inspiration', image: '' },
      { name: 'Business', description: 'Entrepreneurship, startups, and professional growth', image: '' },
      { name: 'Science', description: 'Scientific discoveries, research, and innovation', image: '' },
      { name: 'Health', description: 'Wellness, fitness, mental health, and nutrition', image: '' },
      { name: 'Lifestyle', description: 'Travel, food, culture, and everyday life', image: '' },
    ]);

    const [tech, design, business, science, health, lifestyle] = categories;

    // ─── Tags ─────────────────────────────────────────────────────────────
    console.log('Creating tags...');
    const tagNames = ['javascript', 'react', 'nodejs', 'css', 'typescript', 'design', 'ai', 'startup', 'wellness', 'travel', 'python', 'nextjs'];
    const tags = await Tag.create(tagNames.map((name) => ({ name, blogCount: 0 })));

    // ─── Blogs ────────────────────────────────────────────────────────────
    console.log('Creating blogs...');
    const blogData = [
      {
        title: 'The Future of Web Development in 2025',
        description: 'Exploring the latest trends and technologies shaping the future of web development, from AI-powered tools to edge computing.',
        content: `<h2>The Web is Evolving Faster Than Ever</h2>
<p>Web development in 2025 is at a fascinating inflection point. The convergence of AI tools, edge computing, and new JavaScript frameworks is reshaping how we build applications.</p>
<h3>AI-Powered Development</h3>
<p>AI coding assistants have gone from novelty to necessity. Tools like GitHub Copilot, Cursor, and Claude have fundamentally changed the development workflow. Developers are now spending more time on architecture and less on boilerplate.</p>
<h3>Edge Computing Goes Mainstream</h3>
<p>With platforms like Cloudflare Workers, Deno Deploy, and Vercel Edge Functions, computing at the edge is no longer experimental. This means faster response times, lower latency, and better user experiences globally.</p>
<h3>The Rise of Server Components</h3>
<p>React Server Components have matured significantly. The ability to stream UI from the server while maintaining client-side interactivity represents a paradigm shift in how we think about rendering.</p>
<p>The lines between frontend and backend continue to blur, and full-stack developers who can navigate both worlds are more valuable than ever.</p>`,
        author: john._id,
        category: tech._id,
        tags: ['javascript', 'react', 'nextjs'],
        status: 'published',
        views: 1250,
        likesCount: 45,
        commentsCount: 12,
        isFeatured: true,
        publishedAt: new Date('2025-05-15'),
      },
      {
        title: 'Designing Accessible UI Components from Scratch',
        description: 'A comprehensive guide to building inclusive, accessible UI components that work for everyone, covering ARIA patterns and keyboard navigation.',
        content: `<h2>Accessibility is Not Optional</h2>
<p>When we design and build UI components, accessibility should be baked in from the start — not bolted on as an afterthought. This guide walks through building common components with accessibility at their core.</p>
<h3>Focus Management</h3>
<p>Proper focus management is crucial. When a modal opens, focus should move to the modal. When it closes, focus should return to the trigger element. This seems simple but is often overlooked.</p>
<h3>ARIA Attributes</h3>
<p>ARIA (Accessible Rich Internet Applications) attributes provide semantic meaning to custom elements. A div acting as a button needs role="button", tabindex="0", and keyboard event handlers.</p>
<h3>Color and Contrast</h3>
<p>WCAG 2.1 requires a minimum contrast ratio of 4.5:1 for normal text. Tools like the Chrome DevTools accessibility inspector make it easy to verify contrast ratios in your designs.</p>
<p>Building accessible components is not just about compliance — it's about creating a better experience for all users.</p>`,
        author: jane._id,
        category: design._id,
        tags: ['design', 'css', 'react'],
        status: 'published',
        views: 890,
        likesCount: 38,
        commentsCount: 8,
        isFeatured: true,
        publishedAt: new Date('2025-05-12'),
      },
      {
        title: 'Building a REST API with Node.js and Express',
        description: 'Step-by-step tutorial on creating a production-ready REST API with authentication, validation, and error handling.',
        content: `<h2>From Zero to Production API</h2>
<p>Building a robust REST API requires more than just setting up routes. In this guide, we'll cover the essential patterns for a production-ready Node.js API.</p>
<h3>Project Structure</h3>
<p>A well-organized project structure is the foundation of maintainable code. We follow the MVC pattern with controllers, models, routes, and middleware clearly separated.</p>
<h3>Authentication with JWT</h3>
<p>JSON Web Tokens provide a stateless authentication mechanism. We use httpOnly cookies to store tokens securely, preventing XSS attacks from accessing them.</p>
<h3>Error Handling</h3>
<p>A centralized error handler catches all errors and returns consistent JSON responses. Custom error classes like ApiError make it easy to throw meaningful errors from anywhere in the code.</p>
<h3>Input Validation</h3>
<p>Using express-validator, we validate all incoming data at the route level before it reaches controllers. This keeps our business logic clean and our API secure.</p>`,
        author: admin._id,
        category: tech._id,
        tags: ['nodejs', 'javascript', 'typescript'],
        status: 'published',
        views: 2100,
        likesCount: 67,
        commentsCount: 15,
        isFeatured: true,
        publishedAt: new Date('2025-05-10'),
      },
      {
        title: 'The Psychology of Color in Web Design',
        description: 'Understanding how color choices influence user behavior and emotions in digital products.',
        content: `<h2>Color is Communication</h2>
<p>Every color choice in your design communicates something to your users. Understanding color psychology helps create more effective and emotionally resonant interfaces.</p>
<h3>Blue: Trust and Stability</h3>
<p>It's no coincidence that most financial and tech companies use blue. Blue evokes feelings of trust, security, and professionalism. Facebook, Twitter, and LinkedIn all leverage blue's reassuring qualities.</p>
<h3>Red: Urgency and Passion</h3>
<p>Red creates a sense of urgency and excitement. It's perfect for CTAs, error states, and notification badges. But use it sparingly — too much red can feel aggressive.</p>
<h3>Green: Growth and Success</h3>
<p>Green signals success, growth, and positive outcomes. It's ideal for success messages, confirmation states, and eco-friendly brands.</p>
<p>The best color palettes are intentional, consistent, and accessible. Always test your colors for contrast and consider users with color vision deficiencies.</p>`,
        author: jane._id,
        category: design._id,
        tags: ['design', 'css'],
        status: 'published',
        views: 650,
        likesCount: 29,
        commentsCount: 5,
        publishedAt: new Date('2025-05-08'),
      },
      {
        title: 'Launching Your First SaaS: Lessons from the Trenches',
        description: 'Real-world lessons learned from building and launching a SaaS product, from MVP to first paying customers.',
        content: `<h2>The Journey from Idea to Revenue</h2>
<p>Launching a SaaS product is one of the most challenging and rewarding things you can do as a developer-entrepreneur. Here are the lessons I wish I'd known before starting.</p>
<h3>Start Smaller Than You Think</h3>
<p>Your MVP should be embarrassingly simple. The first version of our product had three features. Just three. And that was enough to validate the idea and get our first 10 paying customers.</p>
<h3>Talk to Users Obsessively</h3>
<p>Every week, I had at least five conversations with users or potential users. These conversations shaped the product more than any amount of internal brainstorming.</p>
<h3>Pricing is a Feature</h3>
<p>We changed our pricing three times in the first year. Don't be afraid to experiment. The right pricing model can be the difference between a hobby project and a viable business.</p>
<p>The most important lesson? Ship fast, learn faster, and never stop talking to your users.</p>`,
        author: john._id,
        category: business._id,
        tags: ['startup'],
        status: 'published',
        views: 1560,
        likesCount: 52,
        commentsCount: 18,
        publishedAt: new Date('2025-05-05'),
      },
      {
        title: 'Understanding AI and Machine Learning Basics',
        description: 'A beginner-friendly introduction to artificial intelligence and machine learning concepts without the jargon.',
        content: `<h2>AI Demystified</h2>
<p>Artificial Intelligence is everywhere, but what does it actually mean? Let's break down the core concepts without drowning in technical jargon.</p>
<h3>What is Machine Learning?</h3>
<p>At its core, machine learning is about teaching computers to learn from data instead of being explicitly programmed. Think of it as training rather than coding.</p>
<h3>Types of Learning</h3>
<p>Supervised learning uses labeled data (like photos labeled "cat" or "dog"). Unsupervised learning finds patterns in unlabeled data. Reinforcement learning learns through trial and error, like a video game AI.</p>
<h3>Neural Networks</h3>
<p>Neural networks are inspired by the human brain. They consist of layers of interconnected nodes that process information. Deep learning uses neural networks with many layers — that's where the "deep" comes from.</p>
<p>Understanding these fundamentals helps you navigate the AI landscape and identify where these technologies can solve real problems.</p>`,
        author: admin._id,
        category: science._id,
        tags: ['ai', 'python'],
        status: 'published',
        views: 980,
        likesCount: 41,
        commentsCount: 9,
        publishedAt: new Date('2025-05-03'),
      },
      {
        title: 'TypeScript Best Practices for Large-Scale Applications',
        description: 'Advanced TypeScript patterns and practices for building maintainable enterprise applications.',
        content: `<h2>Scaling TypeScript</h2>
<p>TypeScript shines in large codebases, but only if you use it effectively. Here are the patterns that have served us well in production.</p>
<h3>Strict Mode is Non-Negotiable</h3>
<p>Always enable strict mode. It catches bugs at compile time that would otherwise slip into production. Yes, it requires more effort upfront, but it pays dividends.</p>
<h3>Use Branded Types</h3>
<p>Branded types prevent mixing up values that have the same underlying type. A UserId and a PostId are both strings, but they're not interchangeable.</p>
<h3>Discriminated Unions</h3>
<p>Discriminated unions are TypeScript's killer feature for modeling state. Instead of optional fields and null checks, use a type field to distinguish between variants.</p>
<h3>Utility Types</h3>
<p>Master the built-in utility types: Pick, Omit, Partial, Required, Record. They eliminate boilerplate and make your types more expressive.</p>`,
        author: john._id,
        category: tech._id,
        tags: ['typescript', 'javascript', 'react'],
        status: 'published',
        views: 1800,
        likesCount: 58,
        commentsCount: 14,
        isFeatured: true,
        publishedAt: new Date('2025-05-01'),
      },
      {
        title: 'Mindful Productivity: Working Smarter, Not Harder',
        description: 'How mindfulness practices can boost your productivity and creativity as a developer.',
        content: `<h2>The Myth of the Hustle</h2>
<p>The tech industry glorifies long hours and constant hustle. But research consistently shows that rest, reflection, and mindfulness lead to better outcomes.</p>
<h3>Deep Work Blocks</h3>
<p>Schedule 2-3 hour blocks of uninterrupted deep work. Close Slack, silence notifications, and focus on a single task. You'll accomplish more in these blocks than in a full day of context-switching.</p>
<h3>The Power of Breaks</h3>
<p>Take a 10-minute break every 90 minutes. Step away from the screen, walk, stretch, or simply breathe. Your brain processes and consolidates information during these breaks.</p>
<h3>Digital Minimalism</h3>
<p>Audit your digital tools regularly. Every app, notification, and subscription is a potential distraction. Keep only what truly adds value to your work.</p>
<p>Productivity isn't about doing more — it's about doing the right things with full presence and intentionality.</p>`,
        author: jane._id,
        category: health._id,
        tags: ['wellness'],
        status: 'published',
        views: 720,
        likesCount: 33,
        commentsCount: 7,
        publishedAt: new Date('2025-04-28'),
      },
      {
        title: 'Next.js 15: What\'s New and Why It Matters',
        description: 'A deep dive into the latest features of Next.js 15, including the new compiler, improved caching, and partial prerendering.',
        content: `<h2>Next.js Continues to Innovate</h2>
<p>Next.js 15 brings significant improvements that change how we think about building React applications. Let's explore the highlights.</p>
<h3>The New Compiler</h3>
<p>The Turbopack compiler is now stable and significantly faster than webpack. Cold starts are nearly instant, and HMR updates are measured in milliseconds.</p>
<h3>Improved Caching</h3>
<p>The caching story has been simplified. fetch requests are no longer cached by default, making the behavior more predictable and easier to reason about.</p>
<h3>Partial Prerendering</h3>
<p>PPR combines static and dynamic rendering at the component level. Your page shell loads instantly as static HTML, while dynamic parts stream in progressively.</p>
<p>These improvements make Next.js even more compelling for production applications where performance and developer experience matter.</p>`,
        author: john._id,
        category: tech._id,
        tags: ['nextjs', 'react', 'javascript'],
        status: 'published',
        views: 3200,
        likesCount: 89,
        commentsCount: 22,
        isFeatured: true,
        publishedAt: new Date('2025-04-25'),
      },
      {
        title: 'Remote Work: Building Culture Without an Office',
        description: 'Strategies for building a strong team culture in fully remote and distributed teams.',
        content: `<h2>Culture is What You Do, Not Where You Are</h2>
<p>After five years of fully remote work, I've learned that culture doesn't require a physical office. It requires intentionality.</p>
<h3>Async-First Communication</h3>
<p>Default to async communication. Not everything needs a meeting. Well-written documents, Loom videos, and thoughtful Slack messages respect everyone's time and timezone.</p>
<h3>Virtual Rituals</h3>
<p>Create shared rituals that aren't work-related. Weekly coffee chats, show-and-tell sessions, and virtual game nights build genuine connections between team members.</p>
<h3>Document Everything</h3>
<p>In a remote team, if it's not written down, it doesn't exist. Create a culture of documentation that empowers everyone with the context they need.</p>
<p>The best remote cultures are built on trust, transparency, and the understanding that great work can happen anywhere.</p>`,
        author: admin._id,
        category: business._id,
        tags: ['startup'],
        status: 'published',
        views: 1100,
        likesCount: 36,
        commentsCount: 11,
        publishedAt: new Date('2025-04-22'),
      },
      {
        title: 'CSS Grid vs Flexbox: When to Use Which',
        description: 'A practical guide to choosing between CSS Grid and Flexbox for your layouts, with real-world examples.',
        content: `<h2>Two Tools, Different Jobs</h2>
<p>CSS Grid and Flexbox are both powerful layout systems, but they excel in different scenarios. Understanding when to use each will make your CSS more elegant and maintainable.</p>
<h3>Flexbox: One-Dimensional Layouts</h3>
<p>Flexbox is perfect for laying out items in a single direction — either a row or a column. Navigation bars, card rows, and centered content are Flexbox's sweet spot.</p>
<h3>Grid: Two-Dimensional Layouts</h3>
<p>CSS Grid shines when you need to control both rows and columns simultaneously. Page layouts, dashboards, and image galleries are natural Grid territory.</p>
<h3>They Work Together</h3>
<p>The real power comes from combining them. Use Grid for the overall page layout and Flexbox for component-level alignment within grid cells.</p>
<p>Don't force one tool to do the other's job. Both have earned their place in modern CSS.</p>`,
        author: jane._id,
        category: design._id,
        tags: ['css', 'design'],
        status: 'published',
        views: 1450,
        likesCount: 44,
        commentsCount: 10,
        publishedAt: new Date('2025-04-20'),
      },
      {
        title: 'The Science of Sleep and Developer Performance',
        description: 'How sleep quality directly impacts coding ability, problem-solving, and creativity.',
        content: `<h2>Sleep is Your Secret Weapon</h2>
<p>As developers, we often sacrifice sleep for productivity. But the science is clear: sleep is not negotiable for peak cognitive performance.</p>
<h3>Memory Consolidation</h3>
<p>During deep sleep, your brain consolidates what you've learned during the day. That new API you studied? Your brain is literally organizing and storing that knowledge while you sleep.</p>
<h3>Problem-Solving</h3>
<p>Ever solved a bug in the shower the next morning? That's your brain's default mode network, which is most active during rest, working on problems in the background.</p>
<h3>Practical Tips</h3>
<p>Maintain a consistent sleep schedule. Avoid screens 30 minutes before bed. Keep your room cool and dark. These simple habits can dramatically improve your sleep quality.</p>
<p>The most productive developers I know all share one trait: they prioritize sleep. Your code quality directly reflects your sleep quality.</p>`,
        author: admin._id,
        category: health._id,
        tags: ['wellness'],
        status: 'published',
        views: 580,
        likesCount: 25,
        commentsCount: 6,
        publishedAt: new Date('2025-04-18'),
      },
    ];

    const blogs = [];
    for (const data of blogData) {
      const slug = slugify(data.title, { lower: true, strict: true });
      blogs.push(await Blog.create({ ...data, slug }));
    }

    // Update category blog counts
    for (const cat of categories) {
      const count = await Blog.countDocuments({ category: cat._id, status: 'published' });
      cat.blogCount = count;
      await cat.save();
    }

    // Update tag blog counts
    for (const tag of tags) {
      const count = await Blog.countDocuments({ tags: tag.name, status: 'published' });
      tag.blogCount = count;
      await tag.save();
    }

    // ─── Comments ─────────────────────────────────────────────────────────
    console.log('Creating comments...');
    const commentData = [
      { content: 'Excellent breakdown of the web dev landscape! The section on edge computing really resonated with me.', author: jane._id, blog: blogs[0]._id },
      { content: 'I\'ve been using RSC in production for 6 months now and can confirm — it\'s a game changer.', author: admin._id, blog: blogs[0]._id },
      { content: 'This is the accessibility guide I wish I had when I started. Sharing with my team!', author: john._id, blog: blogs[1]._id },
      { content: 'Great tutorial! The error handling pattern is exactly what I was looking for.', author: jane._id, blog: blogs[2]._id },
      { content: 'Would love to see a follow-up on rate limiting strategies.', author: john._id, blog: blogs[2]._id },
      { content: 'Color psychology is so underrated in tech. Great article!', author: admin._id, blog: blogs[3]._id },
      { content: 'The MVP advice is spot on. We spent way too long on features nobody used.', author: jane._id, blog: blogs[4]._id },
      { content: 'TypeScript branded types blew my mind. Using them everywhere now.', author: admin._id, blog: blogs[6]._id },
      { content: 'The deep work blocks tip transformed my productivity. Highly recommend!', author: john._id, blog: blogs[7]._id },
      { content: 'PPR is the future. Next.js keeps pushing the boundaries.', author: jane._id, blog: blogs[8]._id },
    ];

    const comments = [];
    for (const data of commentData) {
      comments.push(await Comment.create(data));
    }

    // Add some replies
    await Comment.create([
      { content: 'Totally agree! Edge functions have reduced our latency by 60%.', author: john._id, blog: blogs[0]._id, parentComment: comments[0]._id },
      { content: 'Thanks! Planning a series on advanced patterns next.', author: admin._id, blog: blogs[2]._id, parentComment: comments[4]._id },
    ]);

    // ─── Likes ────────────────────────────────────────────────────────────
    console.log('Creating likes...');
    const likeData = [];
    for (let i = 0; i < blogs.length; i++) {
      const likers = [admin._id, john._id, jane._id].filter(
        (id) => id.toString() !== blogs[i].author.toString()
      );
      for (const userId of likers) {
        likeData.push({ user: userId, targetId: blogs[i]._id, targetType: 'blog' });
      }
    }
    await Like.create(likeData);

    // ─── Bookmarks ────────────────────────────────────────────────────────
    console.log('Creating bookmarks...');
    await Bookmark.create([
      { user: john._id, blog: blogs[1]._id },
      { user: john._id, blog: blogs[5]._id },
      { user: john._id, blog: blogs[8]._id },
      { user: jane._id, blog: blogs[0]._id },
      { user: jane._id, blog: blogs[2]._id },
      { user: jane._id, blog: blogs[6]._id },
      { user: admin._id, blog: blogs[4]._id },
      { user: admin._id, blog: blogs[7]._id },
    ]);

    console.log('\n✅ Seed data created successfully!');
    console.log('─────────────────────────────────────');
    console.log(`  Users:      ${users.length}`);
    console.log(`  Categories: ${categories.length}`);
    console.log(`  Tags:       ${tags.length}`);
    console.log(`  Blogs:      ${blogs.length}`);
    console.log(`  Comments:   ${commentData.length + 2}`);
    console.log('─────────────────────────────────────');
    console.log('\nTest accounts:');
    console.log('  Admin: admin@blog.com / admin123');
    console.log('  User:  john@blog.com  / john123');
    console.log('  User:  jane@blog.com  / jane123');

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();
