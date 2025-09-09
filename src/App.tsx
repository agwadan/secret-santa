import { useState, useEffect } from "react";
import "./App.css";

interface User {
  id: string;
  name: string;
  phone: string;
  hasDrawn: boolean;
  assignedTo?: string;
}

type Stage = "registration" | "drawing" | "completed";
type DrawingView = "overview" | "card-draw";
type Page = "registration-page" | "drawing-page";

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [newUserName, setNewUserName] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showCard, setShowCard] = useState(false);
  const [assignedPerson, setAssignedPerson] = useState<string>("");
  const [currentStage, setCurrentStage] = useState<Stage>("registration");
  const [drawingView, setDrawingView] = useState<DrawingView>("overview");
  const [currentPage, setCurrentPage] = useState<Page>("registration-page");
  const [verificationName, setVerificationName] = useState("");
  const [verificationPhone, setVerificationPhone] = useState("");

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedUsers = localStorage.getItem("secretSantaUsers");
    const savedStage = localStorage.getItem("secretSantaStage") as Stage;

    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }
    if (savedStage) {
      setCurrentStage(savedStage);
    }
  }, []);

  // Save users to localStorage whenever users array changes
  useEffect(() => {
    localStorage.setItem("secretSantaUsers", JSON.stringify(users));
  }, [users]);

  // Save stage to localStorage whenever stage changes
  useEffect(() => {
    localStorage.setItem("secretSantaStage", currentStage);
  }, [currentStage]);

  const formatPhoneNumber = (phone: string) => {
    // Remove all non-digits
    const cleaned = phone.replace(/\D/g, "");
    // Format as (XXX) XXX-XXXX
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return cleaned;
  };

  const addUser = () => {
    if (!newUserName.trim()) {
      alert("Please enter your name");
      return;
    }

    if (!newUserPhone.trim()) {
      alert("Please enter your phone number");
      return;
    }

    const cleanedPhone = newUserPhone.replace(/\D/g, "");
    if (cleanedPhone.length !== 10) {
      alert("Please enter a valid 10-digit phone number");
      return;
    }

    // Check for duplicate name
    if (
      users.find(
        (user) => user.name.toLowerCase() === newUserName.toLowerCase()
      )
    ) {
      alert("A user with this name is already registered");
      return;
    }

    // Check for duplicate phone number
    if (users.find((user) => user.phone.replace(/\D/g, "") === cleanedPhone)) {
      alert("A user with this phone number is already registered");
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      name: newUserName.trim(),
      phone: formatPhoneNumber(cleanedPhone),
      hasDrawn: false,
    };
    setUsers([...users, newUser]);
    setNewUserName("");
    setNewUserPhone("");
  };

  const verifyAndStartDrawing = () => {
    if (!verificationName.trim()) {
      alert("Please enter your name");
      return;
    }

    if (!verificationPhone.trim()) {
      alert("Please enter your phone number");
      return;
    }

    const cleanedVerificationPhone = verificationPhone.replace(/\D/g, "");
    if (cleanedVerificationPhone.length !== 10) {
      alert("Please enter a valid 10-digit phone number");
      return;
    }

    const matchedUser = users.find(
      (user) =>
        user.name.toLowerCase() === verificationName.toLowerCase() &&
        user.phone.replace(/\D/g, "") === cleanedVerificationPhone
    );

    if (!matchedUser) {
      alert(
        "Name and phone number combination not found! Please check your information."
      );
      return;
    }

    if (matchedUser.hasDrawn) {
      alert("You have already drawn your Secret Santa assignment!");
      return;
    }

    setCurrentUser(matchedUser);
    setDrawingView("card-draw");
    setShowCard(false);
    setAssignedPerson("");
  };

  const goBackToOverview = () => {
    setDrawingView("overview");
    setCurrentUser(null);
    setShowCard(false);
    setAssignedPerson("");
    setVerificationName("");
    setVerificationPhone("");
  };

  const switchToDrawingPage = () => {
    setCurrentPage("drawing-page");
  };

  const switchToRegistrationPage = () => {
    setCurrentPage("registration-page");
  };

  const drawCard = () => {
    if (!currentUser) return;

    // Get available people to assign (excluding current user and those already assigned)
    const availablePeople = users.filter(
      (user) =>
        user.id !== currentUser.id &&
        !users.some((u) => u.assignedTo === user.name) &&
        user.name !== currentUser.assignedTo // Prevent reassignment
    );

    if (availablePeople.length === 0) {
      alert("No more people available to assign!");
      return;
    }

    // Randomly select someone
    const randomIndex = Math.floor(Math.random() * availablePeople.length);
    const selectedPerson = availablePeople[randomIndex];

    // Update the current user's assignment
    setUsers(
      users.map((user) =>
        user.id === currentUser.id
          ? { ...user, hasDrawn: true, assignedTo: selectedPerson.name }
          : user
      )
    );

    setAssignedPerson(selectedPerson.name);
    setShowCard(true);
  };

  const resetAll = () => {
    if (
      window.confirm(
        "Are you sure you want to reset everything? This will clear all users and assignments."
      )
    ) {
      setUsers([]);
      setCurrentUser(null);
      setShowCard(false);
      setAssignedPerson("");
      setCurrentStage("registration");
      setCurrentPage("registration-page");
      setDrawingView("overview");
      setNewUserName("");
      setNewUserPhone("");
      setVerificationName("");
      setVerificationPhone("");
      localStorage.removeItem("secretSantaUsers");
      localStorage.removeItem("secretSantaStage");
    }
  };

  const startDrawingStage = () => {
    if (users.length < 2) {
      alert("You need at least 2 participants to start the drawing stage!");
      return;
    }
    setCurrentStage("drawing");
  };

  const canDraw = currentUser && !currentUser.hasDrawn && users.length > 1;

  // Check if all users have drawn
  const allUsersDrawn =
    users.length > 0 && users.every((user) => user.hasDrawn);

  // Auto-transition to completed stage when everyone has drawn
  useEffect(() => {
    if (currentStage === "drawing" && allUsersDrawn) {
      setCurrentStage("completed");
    }
  }, [currentStage, allUsersDrawn]);

  const renderStageIndicator = () => (
    <div className="stage-indicator">
      <div
        className={`stage-step ${
          currentStage === "registration"
            ? "active"
            : currentStage === "drawing" || currentStage === "completed"
            ? "completed"
            : ""
        }`}
      >
        <span className="step-number">1</span>
        <span className="step-label">Registration</span>
      </div>
      <div
        className={`stage-step ${
          currentStage === "drawing"
            ? "active"
            : currentStage === "completed"
            ? "completed"
            : ""
        }`}
      >
        <span className="step-number">2</span>
        <span className="step-label">Drawing</span>
      </div>
      <div
        className={`stage-step ${currentStage === "completed" ? "active" : ""}`}
      >
        <span className="step-number">3</span>
        <span className="step-label">Completed</span>
      </div>
    </div>
  );

  const renderRegistrationStage = () => (
    <div className="container">
      <section className="registration-section">
        <h2>🎄 Join Secret Santa 🎄</h2>
        <p className="stage-description">
          Welcome to the registration phase! Add your name to participate in
          this year's Secret Santa.
        </p>

        <div className="registration-form">
          <div className="input-row">
            <input
              type="text"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Enter your full name"
              onKeyPress={(e) => e.key === "Enter" && addUser()}
            />
            <input
              type="tel"
              value={newUserPhone}
              onChange={(e) => setNewUserPhone(e.target.value)}
              placeholder="Phone number (10 digits)"
              onKeyPress={(e) => e.key === "Enter" && addUser()}
            />
          </div>
          <button
            onClick={addUser}
            disabled={!newUserName.trim() || !newUserPhone.trim()}
            className="join-btn"
          >
            Join Secret Santa
          </button>
        </div>

        <div className="participants">
          <h3>Participants ({users.length})</h3>
          <div className="user-list">
            {users.map((user) => (
              <div key={user.id} className="user-card">
                <div className="user-info">
                  <span className="user-name">{user.name}</span>
                  <span className="user-phone">{user.phone}</span>
                </div>
                <span className="status">✅ Registered</span>
              </div>
            ))}
          </div>
          {users.length === 0 && (
            <p className="empty-state">
              No participants yet. Be the first to join!
            </p>
          )}
        </div>

        <div className="admin-controls">
          <button
            onClick={startDrawingStage}
            disabled={users.length < 2}
            className="start-drawing-btn"
          >
            Start Drawing Stage ({users.length}/2 minimum)
          </button>
        </div>
      </section>
    </div>
  );

  const renderDrawingStage = () => (
    <div className="container">
      <section className="drawing-section">
        <h2>🎁 Draw Your Secret Santa Card 🎁</h2>
        <p className="stage-description">
          Registration is now closed. Each participant can draw their Secret
          Santa assignment!
        </p>

        {drawingView === "overview" ? (
          <div>
            <div className="name-verification">
              <h3>Verify Your Identity</h3>
              <p>
                Please enter your name and phone number exactly as you
                registered:
              </p>
              <div className="verification-form">
                <div className="verification-inputs">
                  <input
                    type="text"
                    value={verificationName}
                    onChange={(e) => setVerificationName(e.target.value)}
                    placeholder="Enter your registered name"
                    onKeyPress={(e) =>
                      e.key === "Enter" && verifyAndStartDrawing()
                    }
                  />
                  <input
                    type="tel"
                    value={verificationPhone}
                    onChange={(e) => setVerificationPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    onKeyPress={(e) =>
                      e.key === "Enter" && verifyAndStartDrawing()
                    }
                  />
                </div>
                <button
                  onClick={verifyAndStartDrawing}
                  disabled={
                    !verificationName.trim() || !verificationPhone.trim()
                  }
                  className="verify-btn"
                >
                  Draw My Card
                </button>
              </div>
            </div>

            <div className="drawing-progress">
              <h3>Drawing Progress</h3>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${
                      (users.filter((u) => u.hasDrawn).length / users.length) *
                      100
                    }%`,
                  }}
                ></div>
              </div>
              <p>
                {users.filter((u) => u.hasDrawn).length} of {users.length}{" "}
                participants have drawn their cards
              </p>

              <div className="anonymous-status">
                <h4>Anonymous Drawing Status</h4>
                <div className="status-grid">
                  {users.map((_, index) => (
                    <div
                      key={index}
                      className={`anonymous-card ${
                        users[index].hasDrawn ? "drawn" : "pending"
                      }`}
                    >
                      <span className="card-number">Card {index + 1}</span>
                      <span className="card-status">
                        {users[index].hasDrawn ? "✅ Drawn" : "⏳ Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="draw-section">
            <p className="welcome-message">
              Welcome, <strong>{currentUser?.name}</strong>! Ready to discover
              your assignment?
            </p>

            {!showCard ? (
              <div className="card-draw">
                <div className="mystery-card">
                  <div className="card-back">
                    <h3>🎁</h3>
                    <p>Your Secret Santa assignment awaits...</p>
                    <p className="mystery-text">
                      Click to reveal your special person!
                    </p>
                  </div>
                </div>
                <button
                  onClick={drawCard}
                  disabled={!canDraw}
                  className="draw-btn"
                >
                  {currentUser?.hasDrawn
                    ? "Already Drawn"
                    : "Reveal My Assignment"}
                </button>
              </div>
            ) : (
              <div className="revealed-card">
                <div className="card-front">
                  <h3>🎄 Your Secret Santa Assignment 🎄</h3>
                  <div className="assignment">
                    <p>You are the Secret Santa for:</p>
                    <h2 className="assigned-name">{assignedPerson}</h2>
                  </div>
                  <p className="message">Make their Christmas magical! 🌟</p>
                  <div className="reminder">
                    <p>
                      <strong>Remember:</strong> Keep this assignment secret
                      until Christmas!
                    </p>
                  </div>
                </div>
              </div>
            )}

            <button onClick={goBackToOverview} className="back-btn">
              Back to Drawing Overview
            </button>
          </div>
        )}
      </section>
    </div>
  );

  const renderCompletedStage = () => (
    <div className="container">
      <section className="completed-section">
        <h2>🎉 Secret Santa Complete! 🎉</h2>
        <p className="stage-description">
          Everyone has drawn their Secret Santa assignments! The magic begins
          now...
        </p>

        <div className="completion-stats">
          <div className="stat-card">
            <h3>{users.length}</h3>
            <p>Total Participants</p>
          </div>
          <div className="stat-card">
            <h3>{users.filter((u) => u.hasDrawn).length}</h3>
            <p>Cards Drawn</p>
          </div>
          <div className="stat-card">
            <h3>100%</h3>
            <p>Complete</p>
          </div>
        </div>

        <div className="final-message">
          <h3>🎄 Happy Holidays! 🎄</h3>
          <p>
            Everyone knows who they're gifting to. Time to start shopping and
            spread the Christmas joy!
          </p>
        </div>
      </section>
    </div>
  );

  const renderPageNavigation = () => (
    <div className="page-navigation">
      <button
        onClick={switchToRegistrationPage}
        className={`nav-btn ${
          currentPage === "registration-page" ? "active" : ""
        }`}
      >
        Registration
      </button>
      <button
        onClick={switchToDrawingPage}
        className={`nav-btn ${currentPage === "drawing-page" ? "active" : ""}`}
        disabled={currentStage === "registration"}
      >
        Drawing
      </button>
    </div>
  );

  return (
    <div className="app">
      <header className="header">
        <h1>🎅 Secret Santa 2025 🎄</h1>
        <p>Join the festive fun and discover who you'll be gifting to!</p>
        {renderStageIndicator()}
        {renderPageNavigation()}
      </header>

      {currentPage === "registration-page" && (
        <>
          {currentStage === "registration" && renderRegistrationStage()}
          {currentStage === "drawing" && (
            <div className="container">
              <section className="info-section">
                <h2>🎄 Registration Complete 🎄</h2>
                <p className="stage-description">
                  Registration has been closed. Switch to the Drawing page to
                  draw your Secret Santa card!
                </p>
                <div className="participants">
                  <h3>Final Participants ({users.length})</h3>
                  <div className="user-list">
                    {users.map((user) => (
                      <div key={user.id} className="user-card">
                        <div className="user-info">
                          <span className="user-name">{user.name}</span>
                          <span className="user-phone">{user.phone}</span>
                        </div>
                        <span className="status">
                          {user.hasDrawn ? "✅ Card Drawn" : "⏳ Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
          {currentStage === "completed" && renderCompletedStage()}
        </>
      )}

      {currentPage === "drawing-page" && (
        <>
          {currentStage === "registration" && (
            <div className="container">
              <section className="info-section">
                <h2>🎁 Drawing Not Available Yet 🎁</h2>
                <p className="stage-description">
                  The drawing stage hasn't started yet. Please wait for the
                  organizer to start the drawing phase.
                </p>
                <div className="drawing-status">
                  <p>
                    Current participants: <strong>{users.length}</strong>
                  </p>
                  <p>
                    Minimum required: <strong>2</strong>
                  </p>
                  {users.length >= 2 ? (
                    <p className="ready-message">
                      ✅ Ready to start drawing when organizer decides!
                    </p>
                  ) : (
                    <p className="waiting-message">
                      ⏳ Waiting for more participants...
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}
          {currentStage === "drawing" && renderDrawingStage()}
          {currentStage === "completed" && renderCompletedStage()}
        </>
      )}

      <div className="admin-section">
        <button onClick={resetAll} className="reset-btn">
          Reset Everything
        </button>
      </div>
    </div>
  );
}

export default App;
