import { createRepository, getAuthenticatedUser } from '../server/github-helper';
import { execSync } from 'child_process';

async function deployToGitHub() {
  try {
    console.log('🔍 Getting GitHub user info...');
    const user = await getAuthenticatedUser();
    console.log(`✅ Authenticated as: ${user.login}`);
    
    const repoName = 'work-hours-crm';
    const description = 'CRM Work Hours Tracking System - Time tracking with user/admin roles, PostgreSQL database, and Material Design UI';
    
    console.log(`\n📦 Creating repository: ${repoName}...`);
    const repo = await createRepository(repoName, description, false);
    console.log(`✅ Repository created successfully!`);
    console.log(`📍 Repository URL: ${repo.html_url}`);
    console.log(`🔗 Clone URL: ${repo.clone_url}`);
    
    console.log('\n📝 Setting up git...');
    
    try {
      execSync('git config user.email "replit@users.noreply.github.com"', { stdio: 'inherit' });
      execSync('git config user.name "Replit User"', { stdio: 'inherit' });
      console.log('✅ Git config set');
    } catch (e) {
      console.log('⚠️ Git config already set or not needed');
    }
    
    console.log('\n📤 Adding all files...');
    try {
      execSync('git add .', { stdio: 'inherit' });
      console.log('✅ Files staged');
    } catch (e) {
      console.log('⚠️ Some files may already be staged');
    }
    
    console.log('\n💾 Creating commit...');
    try {
      execSync('git commit -m "Initial commit - Work Hours CRM System"', { stdio: 'inherit' });
      console.log('✅ Commit created');
    } catch (e) {
      console.log('⚠️ Nothing to commit or commit already exists');
    }
    
    console.log('\n🔗 Adding remote origin...');
    try {
      execSync(`git remote add origin ${repo.clone_url}`, { stdio: 'inherit' });
      console.log('✅ Remote origin added');
    } catch (e) {
      console.log('⚠️ Remote origin may already exist, updating...');
      try {
        execSync(`git remote set-url origin ${repo.clone_url}`, { stdio: 'inherit' });
        console.log('✅ Remote origin updated');
      } catch (e2) {
        console.log('⚠️ Could not update remote origin');
      }
    }
    
    console.log('\n🚀 Pushing to GitHub...');
    try {
      execSync(`git push -u origin main --force`, { stdio: 'inherit' });
      console.log('✅ Code pushed to GitHub successfully!');
    } catch (e) {
      console.log('⚠️ Push failed, trying master branch...');
      try {
        execSync(`git branch -M main`, { stdio: 'inherit' });
        execSync(`git push -u origin main --force`, { stdio: 'inherit' });
        console.log('✅ Code pushed to GitHub successfully!');
      } catch (e2) {
        console.log('❌ Push failed. You may need to push manually.');
        console.log(`Run: git push -u origin main`);
      }
    }
    
    console.log('\n✨ DONE! Your repository is ready:');
    console.log(`📍 ${repo.html_url}`);
    console.log(`\nRepository details:`);
    console.log(`- Name: ${repo.name}`);
    console.log(`- Owner: ${repo.owner.login}`);
    console.log(`- Full name: ${repo.full_name}`);
    console.log(`- Clone URL: ${repo.clone_url}`);
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    if (error.response?.data) {
      console.error('Details:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

deployToGitHub();
