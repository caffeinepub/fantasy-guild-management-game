# Fantasy Guild Management Game

## Overview
A 2D game where players manage a guild of adventurers, recruiting members, managing resources, and sending them on missions to earn rewards. Each player has their own persistent game progress tied to their identity. The game features AI-powered NPCs that provide dynamic advice and context-aware interactions.

## Authentication
- Users authenticate using Internet Identity to access their personal game data
- Each user's game progress is stored and retrieved based on their unique identity
- Guest users can play but their progress will not be saved

## Core Features

### Guild Management
- Recruit new adventurers with different stats and abilities
- View all guild members with their current status (available, on mission, etc.)
- Manage guild resources including gold and items inventory

### Mission System
- Browse available missions with different difficulty levels and rewards
- Send adventurers on missions based on their abilities
- Track active missions with progress and estimated completion times
- Receive mission outcomes with success/failure results and rewards

### Resource Management
- Track guild gold earned from successful missions
- Manage item inventory obtained as mission rewards
- Use resources for recruiting new adventurers or upgrading guild

### Resource Trading
- Exchange gold for items through a simple trading interface
- Convert items back to gold when needed
- View available trades with exchange rates

### Character Upgrades
- Spend gold or items to improve adventurers' stats (attack, defense, magic)
- Unlock special abilities for adventurers using resources
- View upgrade options and costs for each guild member
- Track adventurer progression and enhanced capabilities

### Guild Hall Customization
- Decorate guild hall with various cosmetic items and furniture
- Purchase hall upgrades using gold and items
- Unlock bonuses from hall upgrades (increased mission success rates, faster recruitment, resource generation)
- View available decorations and upgrades with their costs and benefits
- Customize hall appearance and functionality to enhance guild operations

### Random Events System
- Trigger random in-game events during gameplay (monster attacks, treasure discoveries, merchant visits, etc.)
- Present player with decision choices for each event
- Apply consequences based on player decisions affecting resources, guild status, or adventurer conditions
- Display event outcomes and their impact on the guild
- Track event history and their effects on guild progression

### AI-Powered NPC Interactions
- Smart guild advisor NPC provides context-aware advice based on current guild state, resources, and progress
- AI-driven event narrator offers dynamic suggestions and tips during random events
- NPCs analyze player's guild composition, resource levels, and recent activities to provide personalized recommendations
- AI responses adapt to player choices and guild development patterns
- Context-aware tips for optimal mission assignments, resource management, and strategic decisions
- Dynamic advice for character upgrades and guild hall improvements based on current needs

## User Interface
- Login screen with Internet Identity authentication
- Guild overview screen showing current members and resources
- Mission board displaying available and active missions
- Adventurer management interface for viewing stats and assigning missions
- Trading interface for exchanging gold and items
- Character upgrade screen for enhancing adventurer abilities
- Guild hall customization interface for decorating and upgrading the hall
- Random event popup system with decision options and outcome displays
- AI NPC dialogue interface with clear, engaging messages and advice pop-ups
- Guild advisor panel accessible from main interface showing contextual tips
- Simple drag-and-drop or click-based mission assignment

## Visual Design
- Guild hall interface displays the base hall background with placed decorations visually represented
- Decorations (throne, fireplace, tapestry, treasure chest) appear as interactive elements in the hall
- Random event popups feature themed background graphics and event-specific illustrations
- AI NPC interactions display with character portraits and dialogue boxes
- Guild advisor appears as a wise character with clear speech bubbles or advice panels
- All graphics are styled attractively with proper positioning to create an immersive gaming experience
- UI elements maintain a cohesive fantasy game aesthetic throughout the application

## Data Persistence
The backend stores user-specific game data including:
- Guild members and their stats
- Current resources (gold, items inventory)
- Mission progress and history
- Character upgrades and abilities
- Guild hall customizations and decorations
- Random event history and outcomes
- Trading history
- AI interaction history and player preference patterns for personalized advice

Each user's complete game state is saved and loaded automatically when they authenticate.

## Language
All game content and interface elements are in English.
