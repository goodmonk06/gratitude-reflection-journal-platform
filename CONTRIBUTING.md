# Contributing to Gratitude & Reflection Journal Platform

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Respect privacy and security considerations
- Be mindful of the personal nature of journaling applications

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/gratitude-reflection-journal-platform.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes
6. Commit with clear messages
7. Push to your fork
8. Open a Pull Request

## Development Setup

See the main README.md for detailed setup instructions.

Quick start:
```bash
npm install
npm run docker:up
npm run db:push
npm run db:seed
npm run dev
```

## Coding Standards

### TypeScript
- Use strict TypeScript types
- Avoid `any` types
- Document complex functions with JSDoc comments
- Use meaningful variable and function names

### React Components
- Use functional components with hooks
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks
- Use TypeScript interfaces for props

### API Routes
- Validate all inputs with Zod schemas
- Handle errors gracefully
- Return consistent response formats
- Use proper HTTP status codes

### Database
- All schema changes must include migrations
- Test migrations both up and down
- Consider backwards compatibility
- Document schema changes in PR description

## Testing

- Write tests for new features
- Maintain or improve code coverage
- Test edge cases and error conditions
- Run tests before submitting PR: `npm test`

## Pull Request Process

1. **Update Documentation**: Update README.md if adding features
2. **Add Tests**: Include tests for new functionality
3. **Run Linter**: `npm run lint`
4. **Check Build**: Ensure `npm run build` succeeds
5. **Clear Description**: Explain what and why in PR description
6. **Link Issues**: Reference related issues

## Commit Messages

Use conventional commit format:

```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Test changes
- `chore`: Build process or auxiliary tool changes

Examples:
```
feat(api): add entry search by date range
fix(ui): correct calendar date selection bug
docs(readme): update installation instructions
```

## Areas for Contribution

### High Priority
- User authentication integration
- Mobile responsiveness improvements
- Accessibility enhancements
- Performance optimizations
- Additional tests

### Feature Ideas
- Export to PDF/Markdown
- Analytics dashboard
- PWA support
- Themes/customization
- Integration with other wellness apps

### Bug Fixes
- Check the Issues tab for open bugs
- Add tests that reproduce the bug
- Submit fix with tests

## Security

- Never commit API keys or secrets
- Report security vulnerabilities privately
- Follow OWASP security best practices
- Be mindful of PII handling

## Privacy Considerations

This is a personal journaling app. When contributing:
- Respect user privacy in all features
- Make data export/deletion easy
- Keep AI processing optional
- Document data flows clearly
- Consider local-first approaches

## Questions?

- Open an issue for discussion
- Check existing issues and PRs
- Be patient and respectful

Thank you for contributing!
