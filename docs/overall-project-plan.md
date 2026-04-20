## Acquirer’s Multiple Calculator — Basic Requirements Document

### 1\. Overview

This application enables users to calculate the **Acquirer’s Multiple** for one or more companies based on the formula:

> **Acquirer’s Multiple = Enterprise Value / Operating Earnings**

The system provides a simple interface for creating, editing, and storing calculations composed of user-defined financial inputs.

* * *

### 2\. Objectives

-   Provide a structured way to input and calculate Enterprise Value and Operating Earnings
    
-   Allow users to compare two companies within a single workflow
    
-   Persist calculations for later retrieval and analysis
    
-   Support flexible input definitions (multiple line items per category)
    

* * *

### 3\. Core Concepts

#### 3.1 Acquirer’s Multiple

A valuation metric defined as:

-   **Enterprise Value (EV):** Total value of the firm (user-defined inputs)
    
-   **Operating Earnings (OE):** Earnings from operations (user-defined inputs)
    

Both EV and OE are composed of multiple line items entered by the user.

* * *

### 4\. Functional Requirements

#### 4.1 Company Input

-   User can input up to **two companies per calculation**
    
-   Each company can be identified by:
    
    -   Name (string)
        
    -   Ticker Symbol (string, optional)
        

* * *

#### 4.2 Calculation Creation

-   User can create a new calculation record
    
-   Each calculation includes:
    
    -   Calculation Name (string)
        
    -   Date Created (auto-generated)
        
    -   Optional notes (text)
        

* * *

#### 4.3 Enterprise Value Inputs

-   User can add multiple line items under Enterprise Value:
    
    -   Each row includes:
        
        -   Title (string)
            
        -   Amount (decimal, USD)
            
-   System calculates:
    
    -   **Total Enterprise Value = Sum of all EV line items**
        

* * *

#### 4.4 Operating Earnings Inputs

-   User can add multiple line items under Operating Earnings:
    
    -   Each row includes:
        
        -   Title (string)
            
        -   Amount (decimal, USD)
            
-   System calculates:
    
    -   **Total Operating Earnings = Sum of all OE line items**
        

* * *

#### 4.5 Calculation Engine

-   System computes:
    
    -   **Acquirer’s Multiple = Total Enterprise Value / Total Operating Earnings**
        
-   Validation:
    
    -   Prevent division by zero
        
    -   Ensure numeric inputs
        
-   Output:
    
    -   Display calculated multiple per company
        
    -   Display intermediate totals (EV, OE)
        

* * *

#### 4.6 Persistence

-   User can save calculations to database
    
-   Stored data includes:
    
    -   Company metadata
        
    -   EV line items
        
    -   OE line items
        
    -   Computed results
        
-   User can:
    
    -   Retrieve past calculations
        
    -   Edit existing calculations
        
    -   Delete calculations
        

* * *

### 5\. Data Model (Conceptual)

#### Calculation

-   id (UUID)
    
-   name (string)
    
-   created\_at (timestamp)
    
-   notes (text)
    

#### Company

-   id (UUID)
    
-   calculation\_id (FK)
    
-   name (string)
    
-   ticker (string)
    

#### EnterpriseValueItem

-   id (UUID)
    
-   company\_id (FK)
    
-   title (string)
    
-   amount (decimal)
    

#### OperatingEarningsItem

-   id (UUID)
    
-   company\_id (FK)
    
-   title (string)
    
-   amount (decimal)
    

* * *

### 6\. User Interface Requirements

#### 6.1 Calculation Page

-   Form to input:
    
    -   Calculation name
        
    -   Two companies (name/ticker)
        
-   Sections for each company:
    
    -   Enterprise Value table (add/remove rows)
        
    -   Operating Earnings table (add/remove rows)
        

#### 6.2 Dynamic Behavior

-   Real-time updates:
    
    -   Totals for EV and OE
        
    -   Calculated multiple
        
-   Inline validation for numeric inputs
    

#### 6.3 Actions

-   Save Calculation
    
-   Edit Calculation
    
-   Delete Calculation
    
-   Load Existing Calculation
    

* * *

### 7\. Non-Functional Requirements

#### 7.1 Performance

-   Calculations should update in real time (<100ms latency)
    

#### 7.2 Scalability

-   Support thousands of stored calculations per user
    

#### 7.3 Data Integrity

-   Decimal precision for financial data (at least 2–4 decimal places)
    
-   Input validation for all numeric fields
    

#### 7.4 Security

-   User authentication (future scope)
    
-   Data isolation per user (future scope)
    

* * *

### 8\. Future Enhancements (Out of Scope for v1)

-   Automatic financial data ingestion (API integrations)
    
-   Standardized EV/OE templates (e.g., debt, cash, EBITDA adjustments)
    
-   Historical tracking and versioning of calculations
    
-   Visualization (charts, comparisons across companies)
    
-   Portfolio-level analysis
    
-   Integration with securities database (aligns with your existing system)
    

* * *

### 9\. Open Questions

-   Should calculations be tied to authenticated users in v1?
    
-   Should ticker input eventually auto-populate financial data?
    
-   How should negative earnings be handled/displayed?
    
-   Should results be exportable (CSV/PDF)?
    

* * *

### 10\. Success Criteria

-   User can create and save a calculation with two companies
    
-   User can input multiple EV and OE line items
    
-   System correctly computes and displays Acquirer’s Multiple
    
-   User can retrieve and edit saved calculations without data loss