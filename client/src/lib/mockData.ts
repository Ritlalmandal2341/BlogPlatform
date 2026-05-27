import { User, Blog, Comment, Category, Notification } from '@/types';

// ─── Users ───────────────────────────────────────────────────────────────────
export const mockUsers: User[] = [
  {
    _id: 'u1',
    name: 'Sarah Chen',
    email: 'sarah@example.com',
    username: 'sarahchen',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Sarah',
    bio: 'Full-stack developer & technical writer. Passionate about React, Node.js, and building delightful user experiences.',
    role: 'admin',
    isVerified: true,
    socialLinks: { twitter: 'https://twitter.com/sarahchen', github: 'https://github.com/sarahchen', website: 'https://sarahchen.dev' },
    followers: ['u2', 'u3', 'u4', 'u5', 'u6'],
    following: ['u2', 'u3'],
    followersCount: 5,
    followingCount: 2,
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2025-05-20T08:00:00Z',
  },
  {
    _id: 'u2',
    name: 'Alex Rivera',
    email: 'alex@example.com',
    username: 'alexrivera',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Alex',
    bio: 'AI/ML Engineer at TechCorp. Writing about machine learning, deep learning, and the future of AI.',
    role: 'user',
    isVerified: true,
    socialLinks: { twitter: 'https://twitter.com/alexrivera', linkedin: 'https://linkedin.com/in/alexrivera' },
    followers: ['u1', 'u3', 'u4'],
    following: ['u1', 'u5'],
    followersCount: 3,
    followingCount: 2,
    createdAt: '2024-03-22T14:00:00Z',
    updatedAt: '2025-05-18T12:00:00Z',
  },
  {
    _id: 'u3',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    username: 'priyasharma',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Priya',
    bio: 'UX Designer turned Frontend Developer. I write about design systems, CSS, and creative coding.',
    role: 'user',
    isVerified: true,
    socialLinks: { website: 'https://priyasharma.design', github: 'https://github.com/priyasharma' },
    followers: ['u1', 'u2'],
    following: ['u1', 'u2', 'u4'],
    followersCount: 2,
    followingCount: 3,
    createdAt: '2024-05-10T09:00:00Z',
    updatedAt: '2025-05-19T16:00:00Z',
  },
  {
    _id: 'u4',
    name: 'James Wilson',
    email: 'james@example.com',
    username: 'jameswilson',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=James',
    bio: 'DevOps & Cloud architect. Sharing knowledge about Kubernetes, Docker, and CI/CD pipelines.',
    role: 'user',
    isVerified: true,
    socialLinks: { github: 'https://github.com/jameswilson', linkedin: 'https://linkedin.com/in/jameswilson' },
    followers: ['u3', 'u5'],
    following: ['u1', 'u2'],
    followersCount: 2,
    followingCount: 2,
    createdAt: '2024-06-01T11:00:00Z',
    updatedAt: '2025-05-15T10:00:00Z',
  },
  {
    _id: 'u5',
    name: 'Emily Zhang',
    email: 'emily@example.com',
    username: 'emilyzhang',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Emily',
    bio: 'Mobile developer & open-source enthusiast. Writing about React Native, Flutter, and mobile UX.',
    role: 'user',
    isVerified: false,
    socialLinks: { twitter: 'https://twitter.com/emilyzhang' },
    followers: ['u2'],
    following: ['u1'],
    followersCount: 1,
    followingCount: 1,
    createdAt: '2024-08-20T13:00:00Z',
    updatedAt: '2025-05-10T09:00:00Z',
  },
  {
    _id: 'u6',
    name: 'Marcus Johnson',
    email: 'marcus@example.com',
    username: 'marcusjohnson',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Marcus',
    bio: 'Cybersecurity expert and startup mentor. Passionate about building secure and scalable systems.',
    role: 'user',
    isVerified: true,
    socialLinks: { linkedin: 'https://linkedin.com/in/marcusjohnson', website: 'https://marcusjohnson.io' },
    followers: [],
    following: ['u1'],
    followersCount: 0,
    followingCount: 1,
    createdAt: '2024-09-05T08:00:00Z',
    updatedAt: '2025-05-12T14:00:00Z',
  },
];

// ─── Categories ──────────────────────────────────────────────────────────────
export const mockCategories: Category[] = [
  { _id: 'c1', name: 'Technology', slug: 'technology', description: 'Latest in tech, gadgets, and digital transformation', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400', blogCount: 24 },
  { _id: 'c2', name: 'Design', slug: 'design', description: 'UI/UX design, design systems, and creative processes', image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400', blogCount: 18 },
  { _id: 'c3', name: 'Programming', slug: 'programming', description: 'Coding tutorials, best practices, and language deep-dives', image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400', blogCount: 31 },
  { _id: 'c4', name: 'AI & ML', slug: 'ai-ml', description: 'Artificial intelligence, machine learning, and data science', image: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400', blogCount: 15 },
  { _id: 'c5', name: 'Web Dev', slug: 'web-dev', description: 'Frontend, backend, and full-stack web development', image: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=400', blogCount: 27 },
  { _id: 'c6', name: 'Mobile', slug: 'mobile', description: 'iOS, Android, React Native, and Flutter development', image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400', blogCount: 12 },
  { _id: 'c7', name: 'DevOps', slug: 'devops', description: 'Cloud, containers, CI/CD, and infrastructure', image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400', blogCount: 9 },
  { _id: 'c8', name: 'Cybersecurity', slug: 'cybersecurity', description: 'Security best practices, threat analysis, and privacy', image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400', blogCount: 7 },
  { _id: 'c9', name: 'Startup', slug: 'startup', description: 'Entrepreneurship, product development, and growth strategies', image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400', blogCount: 11 },
  { _id: 'c10', name: 'Career', slug: 'career', description: 'Career advice, interview prep, and professional growth', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', blogCount: 14 },
];

// ─── Blogs ───────────────────────────────────────────────────────────────────

const blogContent = `
<h2>Introduction</h2>
<p>In the rapidly evolving landscape of modern software development, staying ahead of the curve is not just an advantage—it's a necessity. This article explores the key concepts, practical implementations, and real-world applications that every developer should know.</p>

<h2>Understanding the Fundamentals</h2>
<p>Before diving into the advanced topics, let's establish a solid foundation. The core principles haven't changed much, but how we apply them has evolved significantly.</p>

<blockquote>
<p>"The best way to predict the future is to create it." — Peter Drucker</p>
</blockquote>

<h3>Key Concepts</h3>
<ul>
<li><strong>Modularity</strong> — Break complex systems into manageable, reusable components</li>
<li><strong>Abstraction</strong> — Hide complexity behind clean, intuitive interfaces</li>
<li><strong>Performance</strong> — Optimize for speed without sacrificing maintainability</li>
<li><strong>Scalability</strong> — Design systems that grow with your needs</li>
</ul>

<h2>Practical Implementation</h2>
<p>Let's look at a concrete example. Here's how you might implement a modern solution:</p>

<pre><code>const createSolution = async (config) => {
  const pipeline = new Pipeline(config);
  await pipeline.initialize();
  
  const result = await pipeline.execute({
    optimize: true,
    cache: true,
    monitor: true,
  });
  
  return result;
};</code></pre>

<h2>Best Practices</h2>
<p>Following industry best practices ensures that your code is not only functional but also maintainable and scalable.</p>

<ol>
<li>Write clean, self-documenting code</li>
<li>Implement comprehensive testing strategies</li>
<li>Use version control effectively</li>
<li>Document your architecture decisions</li>
<li>Continuously refactor and improve</li>
</ol>

<h2>Real-World Applications</h2>
<p>These patterns have been successfully applied in production environments across various industries, from fintech to healthcare, demonstrating their versatility and reliability.</p>

<h2>Conclusion</h2>
<p>The journey of learning never ends. By embracing these principles and staying curious, you'll be well-equipped to tackle the challenges of tomorrow. Remember, the best code is not just code that works—it's code that communicates intent clearly and stands the test of time.</p>
`;

export const mockBlogs: Blog[] = [
  {
    _id: 'b1',
    title: 'Building Scalable React Applications with Next.js 15',
    slug: 'building-scalable-react-apps-nextjs-15',
    description: 'Learn how to architect and build production-ready React applications using Next.js 15, including server components, streaming, and the new App Router.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
    author: mockUsers[0],
    category: mockCategories[4],
    tags: ['react', 'nextjs', 'javascript', 'web-development'],
    status: 'published',
    readTime: 8,
    views: 15420,
    likesCount: 342,
    commentsCount: 28,
    isFeatured: true,
    publishedAt: '2025-05-20T10:00:00Z',
    createdAt: '2025-05-19T08:00:00Z',
    updatedAt: '2025-05-20T10:00:00Z',
  },
  {
    _id: 'b2',
    title: 'The Complete Guide to Machine Learning in 2025',
    slug: 'complete-guide-machine-learning-2025',
    description: 'A comprehensive walkthrough of modern machine learning techniques, from neural networks to transformer models, with practical code examples.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800',
    author: mockUsers[1],
    category: mockCategories[2],
    tags: ['machine-learning', 'ai', 'python', 'deep-learning'],
    status: 'published',
    readTime: 12,
    views: 23100,
    likesCount: 521,
    commentsCount: 45,
    isFeatured: true,
    publishedAt: '2025-05-18T14:00:00Z',
    createdAt: '2025-05-17T09:00:00Z',
    updatedAt: '2025-05-18T14:00:00Z',
  },
  {
    _id: 'b3',
    title: 'Modern CSS Techniques Every Developer Should Know',
    slug: 'modern-css-techniques-developer-should-know',
    description: 'Explore the latest CSS features including container queries, cascade layers, subgrid, and the :has() selector with practical examples.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800',
    author: mockUsers[2],
    category: mockCategories[4],
    tags: ['css', 'web-design', 'frontend', 'responsive'],
    status: 'published',
    readTime: 6,
    views: 8740,
    likesCount: 198,
    commentsCount: 15,
    isFeatured: false,
    publishedAt: '2025-05-15T11:00:00Z',
    createdAt: '2025-05-14T16:00:00Z',
    updatedAt: '2025-05-15T11:00:00Z',
  },
  {
    _id: 'b4',
    title: 'Kubernetes Best Practices for Production Deployments',
    slug: 'kubernetes-best-practices-production',
    description: 'Battle-tested strategies for running Kubernetes in production, covering security, scaling, monitoring, and disaster recovery.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800',
    author: mockUsers[3],
    category: mockCategories[0],
    tags: ['kubernetes', 'devops', 'docker', 'cloud'],
    status: 'published',
    readTime: 10,
    views: 11200,
    likesCount: 267,
    commentsCount: 22,
    isFeatured: true,
    publishedAt: '2025-05-12T09:00:00Z',
    createdAt: '2025-05-11T14:00:00Z',
    updatedAt: '2025-05-12T09:00:00Z',
  },
  {
    _id: 'b5',
    title: 'React Native vs Flutter: A 2025 Comparison',
    slug: 'react-native-vs-flutter-2025',
    description: 'An in-depth comparison of React Native and Flutter for cross-platform mobile development, including performance benchmarks and developer experience.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800',
    author: mockUsers[4],
    category: mockCategories[5],
    tags: ['react-native', 'flutter', 'mobile', 'cross-platform'],
    status: 'published',
    readTime: 9,
    views: 19500,
    likesCount: 415,
    commentsCount: 67,
    isFeatured: false,
    publishedAt: '2025-05-10T13:00:00Z',
    createdAt: '2025-05-09T10:00:00Z',
    updatedAt: '2025-05-10T13:00:00Z',
  },
  {
    _id: 'b6',
    title: 'Zero Trust Security: Protecting Your Applications',
    slug: 'zero-trust-security-protecting-applications',
    description: 'Understanding and implementing zero trust architecture for modern web applications, covering authentication, authorization, and encryption strategies.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800',
    author: mockUsers[5],
    category: mockCategories[7],
    tags: ['security', 'zero-trust', 'authentication', 'encryption'],
    status: 'published',
    readTime: 7,
    views: 6300,
    likesCount: 145,
    commentsCount: 11,
    isFeatured: false,
    publishedAt: '2025-05-08T16:00:00Z',
    createdAt: '2025-05-07T12:00:00Z',
    updatedAt: '2025-05-08T16:00:00Z',
  },
  {
    _id: 'b7',
    title: 'TypeScript 5.5: What\'s New and How to Use It',
    slug: 'typescript-5-5-whats-new',
    description: 'A deep dive into TypeScript 5.5\'s new features including inferred type predicates, control flow narrowing improvements, and the new Set methods.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800',
    author: mockUsers[0],
    category: mockCategories[2],
    tags: ['typescript', 'javascript', 'programming', 'type-safety'],
    status: 'published',
    readTime: 7,
    views: 12800,
    likesCount: 289,
    commentsCount: 19,
    isFeatured: false,
    publishedAt: '2025-05-06T10:00:00Z',
    createdAt: '2025-05-05T15:00:00Z',
    updatedAt: '2025-05-06T10:00:00Z',
  },
  {
    _id: 'b8',
    title: 'Building AI-Powered Features with OpenAI API',
    slug: 'building-ai-powered-features-openai-api',
    description: 'Step-by-step guide to integrating OpenAI\'s GPT and DALL·E APIs into your web applications, with real-world use cases and best practices.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800',
    author: mockUsers[1],
    category: mockCategories[3],
    tags: ['ai', 'openai', 'api', 'chatgpt'],
    status: 'published',
    readTime: 11,
    views: 31200,
    likesCount: 678,
    commentsCount: 52,
    isFeatured: true,
    publishedAt: '2025-05-04T12:00:00Z',
    createdAt: '2025-05-03T08:00:00Z',
    updatedAt: '2025-05-04T12:00:00Z',
  },
  {
    _id: 'b9',
    title: 'Mastering Figma: Design Systems from Scratch',
    slug: 'mastering-figma-design-systems',
    description: 'Create a comprehensive design system in Figma, including tokens, components, variants, and auto-layout patterns for consistent product design.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',
    author: mockUsers[2],
    category: mockCategories[1],
    tags: ['figma', 'design-systems', 'ui-design', 'components'],
    status: 'published',
    readTime: 9,
    views: 7600,
    likesCount: 176,
    commentsCount: 13,
    isFeatured: false,
    publishedAt: '2025-05-02T15:00:00Z',
    createdAt: '2025-05-01T11:00:00Z',
    updatedAt: '2025-05-02T15:00:00Z',
  },
  {
    _id: 'b10',
    title: 'How to Land Your First Developer Job in 2025',
    slug: 'land-first-developer-job-2025',
    description: 'A practical roadmap for aspiring developers — from building your portfolio and contributing to open source, to acing technical interviews.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
    author: mockUsers[0],
    category: mockCategories[9],
    tags: ['career', 'interview', 'junior-developer', 'portfolio'],
    status: 'published',
    readTime: 8,
    views: 28400,
    likesCount: 892,
    commentsCount: 104,
    isFeatured: true,
    publishedAt: '2025-04-28T10:00:00Z',
    createdAt: '2025-04-27T09:00:00Z',
    updatedAt: '2025-04-28T10:00:00Z',
  },
  {
    _id: 'b11',
    title: 'Building a Startup MVP: From Idea to Launch in 30 Days',
    slug: 'startup-mvp-idea-to-launch',
    description: 'A practical framework for turning your startup idea into a minimum viable product within 30 days, including tech stack choices and go-to-market strategy.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800',
    author: mockUsers[5],
    category: mockCategories[8],
    tags: ['startup', 'mvp', 'product', 'entrepreneurship'],
    status: 'published',
    readTime: 10,
    views: 14700,
    likesCount: 356,
    commentsCount: 31,
    isFeatured: false,
    publishedAt: '2025-04-25T14:00:00Z',
    createdAt: '2025-04-24T10:00:00Z',
    updatedAt: '2025-04-25T14:00:00Z',
  },
  {
    _id: 'b12',
    title: 'Advanced Docker Networking: A Practical Guide',
    slug: 'advanced-docker-networking-guide',
    description: 'Master Docker networking concepts including bridge, overlay, and macvlan networks with hands-on examples for microservices architectures.',
    content: blogContent,
    thumbnail: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=800',
    author: mockUsers[3],
    category: mockCategories[0],
    tags: ['docker', 'networking', 'microservices', 'devops'],
    status: 'published',
    readTime: 8,
    views: 5900,
    likesCount: 132,
    commentsCount: 8,
    isFeatured: false,
    publishedAt: '2025-04-22T09:00:00Z',
    createdAt: '2025-04-21T14:00:00Z',
    updatedAt: '2025-04-22T09:00:00Z',
  },
];

// ─── Comments ────────────────────────────────────────────────────────────────
export const mockComments: Comment[] = [
  {
    _id: 'cm1',
    content: 'This is an incredibly well-written article! The section on server components really clarified some concepts I was struggling with. Thanks for sharing!',
    author: mockUsers[1],
    blog: 'b1',
    parentComment: null,
    likesCount: 12,
    isEdited: false,
    replies: [
      {
        _id: 'cm2',
        content: 'Glad it helped! Server components are definitely a paradigm shift. Let me know if you have any other questions.',
        author: mockUsers[0],
        blog: 'b1',
        parentComment: 'cm1',
        likesCount: 5,
        isEdited: false,
        createdAt: '2025-05-20T14:30:00Z',
        updatedAt: '2025-05-20T14:30:00Z',
      },
    ],
    createdAt: '2025-05-20T12:00:00Z',
    updatedAt: '2025-05-20T12:00:00Z',
  },
  {
    _id: 'cm3',
    content: 'Great comparison of the two frameworks. I\'ve been using React Native for 2 years and recently started exploring Flutter. Your benchmark results match my experience.',
    author: mockUsers[3],
    blog: 'b5',
    parentComment: null,
    likesCount: 8,
    isEdited: false,
    createdAt: '2025-05-11T08:00:00Z',
    updatedAt: '2025-05-11T08:00:00Z',
  },
  {
    _id: 'cm4',
    content: 'The code examples are super clear and easy to follow. Would love to see a follow-up article on testing strategies with these patterns!',
    author: mockUsers[2],
    blog: 'b1',
    parentComment: null,
    likesCount: 15,
    isEdited: true,
    createdAt: '2025-05-21T09:00:00Z',
    updatedAt: '2025-05-21T10:30:00Z',
  },
  {
    _id: 'cm5',
    content: 'I implemented the zero trust approach in our startup last month and the results have been amazing. This article would have saved me weeks of research!',
    author: mockUsers[4],
    blog: 'b6',
    parentComment: null,
    likesCount: 6,
    isEdited: false,
    createdAt: '2025-05-09T11:00:00Z',
    updatedAt: '2025-05-09T11:00:00Z',
  },
  {
    _id: 'cm6',
    content: 'Bookmarked this for my interview prep! The portfolio advice is gold. 🙌',
    author: mockUsers[4],
    blog: 'b10',
    parentComment: null,
    likesCount: 23,
    isEdited: false,
    createdAt: '2025-04-29T07:00:00Z',
    updatedAt: '2025-04-29T07:00:00Z',
  },
];

// ─── Notifications ───────────────────────────────────────────────────────────
export const mockNotifications: Notification[] = [
  { _id: 'n1', recipient: 'u1', sender: mockUsers[1], type: 'like', targetId: 'b1', targetType: 'blog', message: 'Alex Rivera liked your post', isRead: false, createdAt: '2025-05-20T15:00:00Z' },
  { _id: 'n2', recipient: 'u1', sender: mockUsers[2], type: 'comment', targetId: 'b1', targetType: 'blog', message: 'Priya Sharma commented on your post', isRead: false, createdAt: '2025-05-21T09:00:00Z' },
  { _id: 'n3', recipient: 'u1', sender: mockUsers[3], type: 'follow', targetId: 'u1', targetType: 'user', message: 'James Wilson started following you', isRead: true, createdAt: '2025-05-19T11:00:00Z' },
  { _id: 'n4', recipient: 'u1', sender: mockUsers[4], type: 'like', targetId: 'b7', targetType: 'blog', message: 'Emily Zhang liked your post', isRead: true, createdAt: '2025-05-18T16:00:00Z' },
  { _id: 'n5', recipient: 'u1', sender: mockUsers[5], type: 'comment', targetId: 'b10', targetType: 'blog', message: 'Marcus Johnson commented on your post', isRead: false, createdAt: '2025-05-17T14:00:00Z' },
];

// Update category blog counts based on actual mockBlogs array
mockCategories.forEach((cat) => {
  cat.blogCount = mockBlogs.filter((b) => b.category._id === cat._id).length;
});

// ─── Helper functions ────────────────────────────────────────────────────────
export function getBlogsByCategory(slug: string): Blog[] {
  return mockBlogs.filter((b) => b.category.slug === slug);
}

export function getBlogBySlug(slug: string): Blog | undefined {
  return mockBlogs.find((b) => b.slug === slug);
}

export function getCommentsByBlog(blogId: string): Comment[] {
  return mockComments.filter((c) => c.blog === blogId);
}

export function getUserByUsername(username: string): User | undefined {
  return mockUsers.find((u) => u.username === username);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return mockCategories.find((c) => c.slug === slug);
}

export function searchBlogs(query: string): Blog[] {
  const q = query.toLowerCase();
  return mockBlogs.filter(
    (b) =>
      b.title.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q) ||
      b.tags.some((t) => t.toLowerCase().includes(q))
  );
}

export function getTrendingBlogs(): Blog[] {
  return [...mockBlogs].sort((a, b) => b.views - a.views).slice(0, 8);
}

export function getFeaturedBlogs(): Blog[] {
  return mockBlogs.filter((b) => b.isFeatured);
}

export function getRecentBlogs(limit = 6): Blog[] {
  return [...mockBlogs]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, limit);
}

export function getRelatedBlogs(blog: Blog, limit = 3): Blog[] {
  return mockBlogs
    .filter((b) => b._id !== blog._id && (b.category._id === blog.category._id || b.tags.some((t) => blog.tags.includes(t))))
    .slice(0, limit);
}
