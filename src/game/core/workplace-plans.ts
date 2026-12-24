/**
 * Where everything stands in each workplace, in the notation explained in workplace-layouts.ts.
 * Rooms are 24 by 19 tiles unless they say otherwise. The entrance is in the middle of the front wall
 * and the doorway to the east wing opens at rows 9 to 12, so both are kept clear.
 */
export interface Plan { cols?: number; rows?: number; text: string }

export const PLANS: Record<string, Plan> = {
  pizzazz: { text: `
    window 16 20
    zone 1 1 9 10 :a
    ~menu 8 1 3
    oven 1 1 3 2
    oven 5 1 3 2
    drinks 11 1 2 1
    boxes 13 1
    prep 1 5 7 1 :tops
    prep 1 8 5 1
    ~dough 7 8
    bigpizza 10 9 2 2
    rcpt 2 12 5 1
    boxes 7 12
    boxes 8 14
    moped 2 15 2 1
    dine 15 3 2 1
    chair 14 3 :e
    chair 17 3 :w
    dine 20 3 2 1
    chair 19 3 :e
    chair 22 3 :w
    dine 15 7 2 1
    chair 14 7 :e
    chair 17 7 :w
    dine 20 7 1 1
    chair 19 7 :e
    chair 21 7 :w
    dine 16 11 2 2
    chair 15 11 :e
    chair 18 11 :w
    chair 15 12 :e
    chair 18 12 :w
    dine 17 15 2 1
    chair 16 15 :e
    chair 19 15 :w
    plant 21 16
    plant 1 17
    @ 2 6 Pizza prep · check tickets and allergens
    @ 7 15 Dispatch counter · delivery shifts
    @ 2 3 Kitchen station · start shift
  ` },
  goggle: { text: `
    window 14
    zone 1 1 9 5 :a
    zone 15 1 8 6 :b
    slide 1 1 5 2
    ballpit 6 1 3 2
    board 9 1 5 1 :maths
    podwall 16 1 6 1
    meet 16 3 5 2 :round
    chair 15 3 :e
    chair 21 4 :w
    chair 17 5
    chair 19 5
    desk 1 6 3 1 :dual
    chair 2 7
    desk 5 6 3 1 :dual
    chair 6 7
    pingpong 10 8 3 2
    ~rug 14 8 7 4 :b
    beanbag 15 9 1 1 :ef6f6c
    beanbag 17 10 1 1 :f7b731
    beanbag 19 9 1 1 :8c7ae6
    rcpt 2 11 4 1
    plant 1 11 1 1 :tall
    arcade 7 11 2 1
    bikes 4 15 3 1
    bar 16 13 5 1
    gears 14 15 2 2
    plant 21 16 1 1 :b
    plant 1 16 1 1
    @ 2 4 Dev pod · fix the failing build
    @ 1 8 Dev pod · code review
    @ 16 6 Meeting pod · sprint planning
    @ 10 2 Whiteboard wall · system design
    @ 17 12 Lounge · pair programming
  ` },
  macrosoft: { text: `
    zone 14 1 9 7 :a
    glass 13 1 1 3
    glass 13 5 1 3
    rack 15 1 4 1
    rack 19 1 4 1
    rack 15 5 4 1
    rack 20 5 2 1
    ~cables 15 2 7 3
    ~queue 3 1 6
    desk 1 3 3 1 :dual
    chair 2 4
    desk 5 3 3 1
    chair 6 4
    desk 9 3 3 1 :dual
    chair 10 4
    repair 1 7 5 1
    chair 3 8
    desk 8 7 3 1 :dual
    chair 9 8
    helpdesk 14 10 7 1
    bigmouse 8 10 3 2
    ~bigkeys 1 10 6 2
    rcpt 2 13 4 1
    parts 16 14 5 1
    printer 1 13
    cooler 21 14
    plant 8 15
    plant 1 17
    plant 21 17
    @ 15 11 Walk-up helpdesk · fix it in person
    @ 4 5 Ticket queue · first-line support
    @ 7 9 Remote support desk
    @ 16 6 Server room · check the racks
    @ 1 9 Password reset desk · verify the user
  ` },
  barklays: { text: `
    zone 9 1 6 17 :a
    vault 9 1 6 2
    ~ticker 16 1 7
    column 8 3
    column 15 3
    teller 1 4 7 1
    teller 16 4 7 1
    rope 2 7 5 1
    rope 17 7 5 1
    bigcoin 11 7 2 2
    desk 2 9 3 1 :dual
    chair 3 10
    desk 17 10 3 1
    chair 18 11
    column 8 10
    column 15 10
    rcpt 2 13 4 1
    atm 7 14 2 1
    sofa 16 14 4 1
    plant 15 15
    coffee 17 16 2 1
    lamp 21 14
    plant 21 17
    plant 1 17
    @ 2 5 Teller counter · serve the queue
    @ 2 11 Mortgage & savings advice
    @ 17 12 Fraud desk · check the account
    @ 17 5 Teller counter 2 · cash and change
    @ 10 5 Queue · greet the next customer
  ` },
  "st-plasters": { cols: 26, text: `
    window 3 9 15 21
    zone 1 1 24 6 :a
    bed 2 2 2 3 :1
    chair 4 4 :w
    ~curtain 5 1 1 4
    bed 8 2 2 3 :2
    chair 10 4 :w
    ~curtain 11 1 1 4
    bed 14 2 2 3 :3
    chair 16 4 :w
    ~curtain 17 1 1 4
    bed 20 2 2 3 :4
    chair 22 4 :w
    medtrolley 6 2
    medtrolley 12 2
    medtrolley 18 2
    nurses 9 8 8 2
    medstore 1 8 4 1
    wheelchair 20 8
    wheelchair 22 8
    heart 3 10 2 2
    ~ambulancefloor 12 11 2 6
    rcpt 3 14 5 1
    seats 17 14 6 1
    handwash 9 14
    weigh 1 14
    plant 24 17
    plant 1 17
    @ 18 15 Ward reception · book the patient in
    @ 11 10 Nurses' station · triage the list
    @ 2 5 Bay 1 · take observations
    @ 8 5 Bay 2 · check on the patient
    @ 14 5 Bay 3 · update the chart
  ` },
  tescow: { cols: 26, text: `
    fridges 1 1 8 1
    bakery 10 1 6 1
    fridges 17 1 8 1
    ~aisle 4 4 3 1 :Aisle_1
    ~aisle 11 4 3 1 :Aisle_2
    ~aisle 19 4 3 1 :Aisle_3
    gondola 2 4 7 1
    gondola 10 4 6 1 :bread
    gondola 17 4 6 1
    gondola 2 7 6 1 :drink
    freezer 9 7 7 2
    gondola 17 7 6 1
    fruit 1 10 4 2
    fruit 6 10 3 2
    till 16 11 4 1
    till 21 13 3 1
    till 16 14 4 1
    rcpt 3 14 4 1
    trolley 8 15 3 1
    boxes 1 14
    boxes 21 16
    plant 1 17
    plant 24 17
    @ 3 5 Stock aisle · start shift
    @ 11 5 Stock aisle · start shift
    @ 18 8 Stock aisle · start shift
  ` },
  lawz: { text: `
    zone 8 2 8 5 :a
    lawbooks 1 1 7 1
    ~ladder 4 1
    lawbooks 16 1 7 1
    ~ladder 18 1
    fireplace 10 1 4 1
    ~rug 8 3 8 4 :b
    armchair 8 3 1 1 :e
    armchair 15 3 1 1 :w
    coffee 11 4 2 1
    lawbooks 1 4 5 1
    meet 17 4 5 2
    chair 16 4 :e
    chair 18 6
    chair 20 6
    desk 1 8 3 1 :law
    chair 2 9
    desk 5 8 3 1 :law
    chair 6 9
    scales 11 9 2 2
    desk 15 9 3 1 :law
    chair 16 10
    desk 19 8 3 1 :law
    rcpt 2 13 4 1
    globe 7 14 2 2
    sofa 16 13 4 1
    coffee 17 15 2 1
    lamp 20 13
    plant 15 13
    plant 1 17
    plant 21 17
    @ 1 2 Law library · research the case
    @ 1 10 Paralegal desk · review the contract
    @ 15 11 Trainee desk · draft the letter
    @ 17 7 Boardroom · client meeting
    @ 1 5 Archive · confidential files
  ` },
  netflics: { cols: 26, text: `
    zone 1 1 11 9 :a
    zone 16 1 9 11 :b
    stage 1 1 9 4
    camera 4 7 2 2
    spot 1 7
    spot 9 6 1 1 :l
    director 7 7
    ~clapper 11 1 4
    ~cinema 17 1 7 2
    cineseats 17 5 7 1
    cineseats 17 7 7 1
    popcorn 24 7
    edit 11 4 3 1
    chair 12 5
    edit 11 8 3 1
    chair 12 9
    mirrors 1 11 4 1
    chair 2 12
    clapbig 8 12 2 1
    rcpt 3 14 4 1
    awards 1 14 2 1
    ~rug 16 12 7 5
    sofa 17 13 5 1
    coffee 18 15 3 1
    spot 15 13
    plant 1 17
    plant 24 17
    @ 11 6 Edit suite · cut the trailer
    @ 1 5 Social desk · write the post
    @ 17 9 Analytics screen · campaign results
    @ 11 10 Edit suite 2 · colour grade
    @ 18 16 Green room · brief the guest
  ` },
  // ── Employers with training offices ──
  "jpmorgan-chase": { text: `
    zone 7 1 10 11 :a
    lawbooks 1 1 5 1
    board 8 1 8 1 :maths
    ~clocks 17 1 6
    column 6 1
    column 17 1
    desk 1 4 4 1 :dual
    chair 2 5
    desk 19 4 4 1 :dual
    chair 20 5
    desk 1 7 4 1 :dual
    chair 2 8
    desk 19 7 4 1 :dual
    chair 20 8
    meet 8 4 8 2
    chair 9 3 :s
    chair 11 3 :s
    chair 14 3 :s
    chair 9 6
    chair 11 6
    chair 14 6
    column 6 7
    column 17 7
    globe 11 9 2 2
    rcpt 2 13 5 1
    sofa 16 13 5 1
    coffee 17 15 3 1
    lamp 21 13
    bars3d 7 15 3 1
    plant 8 13
    plant 1 17
    plant 21 17
    @ 1 6 Quant desk · test the pricing model
    @ 9 2 Formula wall · check the working
    @ 19 6 Data desk · clean the price history
    @ 10 7 Research table · present the findings
    @ 1 9 Risk desk · review the assumptions
  ` },
  accenture: { text: `
    window 16 20
    zone 14 8 9 9 :a
    ~stickywall 1 1 9
    podium 14 2 7 2
    meet 2 4 6 2 :round
    chair 3 3 :s
    chair 6 3 :s
    chair 1 4 :e
    chair 3 6
    chair 5 6
    chair 8 5 :w
    beanbag 14 6 1 1 :7c3eb4
    beanbag 16 6 1 1 :f0b63f
    beanbag 18 6 1 1 :3fb0a8
    beanbag 20 6 1 1 :ef6f6c
    board 1 9 4 1
    desk 6 9 3 1 :laptop
    chair 7 10
    bulb 11 9 2 2
    ~rug 15 9 7 5 :b
    armchair 15 10 1 1 :e
    armchair 20 10 1 1 :w
    coffee 17 10 2 1
    sofa 16 13 4 1
    rcpt 2 13 4 1
    bar 7 14 2 1
    pie 5 15 2 2
    plant 21 13
    plant 1 17
    plant 21 17
    @ 2 2 Sticky-note wall · group the ideas
    @ 4 7 Workshop table · map the process
    @ 1 10 Whiteboard · plan the project
    @ 16 7 Stage · pitch to the client
    @ 6 11 Data desk · build the dashboard
  ` },
  aws: { text: `
    zone 1 1 22 8 :a
    whiterack 1 1 5 1
    whiterack 7 1 5 1
    whiterack 13 1 5 1
    whiterack 19 1 4 1
    ~cloud 2 1 4 3
    ~cloud 10 2 4 3
    ~cloud 18 1 4 3
    whiterack 1 5 4 1
    whiterack 6 5 4 1
    whiterack 14 5 4 1
    whiterack 19 5 3 1
    ~cables 2 2 8 3
    ~cables 13 2 8 3
    glass 1 8 9 1
    glass 14 8 8 1
    control 1 10 6 1
    chair 2 11
    chair 4 11
    holo 11 10 2 2
    desk 16 10 3 1 :dual
    chair 17 11
    rcpt 2 14 5 1
    sofa 16 14 4 1
    board 17 16 4 1
    plant 8 14 1 1 :tall
    plant 21 14
    plant 1 17
    @ 1 3 Server aisle · check the racks
    @ 14 3 Server aisle · add capacity
    @ 1 12 Control desk · watch the service
    @ 16 12 Architect desk · draw the system
    @ 16 6 Network bay · trace the cable
  ` },
  deloitte: { text: `
    window 1 20
    zone 14 1 9 7 :a
    filing 4 1 6 1
    bars3d 11 1 5 2
    filing 17 1 3 1
    desk 1 4 3 1
    chair 2 5
    desk 5 4 3 1 :dual
    chair 6 5
    meet 15 4 6 2
    chair 14 4 :e
    chair 21 5 :w
    chair 16 6
    chair 18 6
    desk 1 8 3 1 :dual
    chair 2 9
    desk 5 8 3 1
    chair 6 9
    calculator 11 9 2 2
    pie 16 9 2 2
    filing 19 9 3 1
    rcpt 2 13 4 1
    printer 7 13
    sofa 16 13 4 1
    coffee 17 15 2 1
    lamp 20 13
    plant 15 13
    plant 1 17
    plant 21 17
    @ 1 6 Audit desk · match the invoices
    @ 5 2 Records · find the receipts
    @ 16 7 Client table · explain the findings
    @ 11 3 Big chart · check the trend
    @ 1 10 Data desk · spot the outlier
  ` },
  cognizant: { text: `
    zone 1 1 14 11 :a
    neural 1 1 6 2
    robobench 8 1 5 1
    ~wscreen 14 1 4 1 :net
    ~wscreen 18 1 4 1 :line
    robotarm 2 5 2 2 :chess
    robotarm 5 5 2 2
    robobench 8 5 5 1
    chair 10 6
    desk 15 4 3 1 :dual
    chair 16 5
    desk 19 4 3 1 :dual
    chair 20 5
    board 15 7 4 1 :maths
    robot 10 10
    robot 13 9 1 1 :b
    pingpong 16 9 3 2
    rcpt 2 13 4 1
    printer3d 7 14 2 1
    sofa 16 14 4 1
    robot 21 14
    plant 1 9
    plant 1 17
    plant 21 17
    @ 1 3 Neural net · follow the signal
    @ 3 7 Robot arms · train the grip
    @ 8 2 Robot bench · test the sensor
    @ 15 6 Model desk · check for bias
    @ 15 8 Maths board · explain the loss
  ` },
  github: { text: `
    zone 13 7 9 6 :a
    ~branchwall 1 1 13 1
    ~kanban 15 1 7 1
    desk 1 4 3 1 :dual
    chair 2 5
    desk 5 4 3 1 :dual
    chair 6 5
    desk 9 4 3 1 :dual
    chair 10 5
    desk 14 4 3 1 :laptop
    chair 15 5
    desk 18 4 3 1 :laptop
    chair 19 5
    desk 1 8 3 1 :dual
    chair 2 9
    pingpong 5 8 3 2
    duck 10 9 2 2
    ~rug 14 8 7 4 :b
    beanbag 15 8 1 1 :5b7bd5
    beanbag 17 9 1 1 :e2738f
    beanbag 19 8 1 1 :f0b63f
    beanbag 16 11 1 1 :4fae7f
    rcpt 2 13 4 1
    arcade 7 13 2 1
    bar 16 14 5 1
    bikes 4 16 2 1
    plant 1 17
    plant 21 17
    plant 1 11 1 1 :tall
    @ 1 2 Branch wall · merge the change
    @ 1 6 Dev desk · fix the failing test
    @ 9 6 Dev desk · review the code
    @ 15 2 Task board · plan the sprint
    @ 8 11 Rubber duck · explain the bug
  ` },
  "goldman-sachs": { text: `
    ~quotes 5 1 14 1
    ~clocks 1 1 4
    ~ticker 19 1 4
    desk 2 4 5 1 :trade
    chair 3 5
    chair 5 5
    desk 9 4 6 1 :trade
    chair 10 5
    chair 12 5
    desk 17 4 5 1 :trade
    chair 18 5
    chair 20 5
    desk 2 8 5 1 :trade
    chair 3 9
    chair 5 9
    desk 17 8 5 1 :trade
    chair 18 9
    chair 20 9
    bell 11 8 2 2
    bull 14 13 4 2
    rcpt 2 13 5 1
    sofa 18 16 3 1
    cooler 8 13
    plant 21 13
    plant 1 17
    plant 1 11
    @ 2 6 Trading desk · check the position
    @ 10 6 Trading desk · price the bond
    @ 18 6 Risk desk · test the limit
    @ 3 10 Risk desk · run the stress test
    @ 18 10 Trading desk · close the book
  ` },
  ibm: { text: `
    zone 1 1 22 8 :a
    ~soc 3 1 18 2
    desk 3 4 5 1 :trade
    chair 4 5
    chair 6 5
    desk 10 4 5 1 :trade
    chair 11 5
    chair 13 5
    desk 17 4 5 1 :trade
    chair 18 5
    chair 20 5
    rack 1 8 4 1
    rack 6 8 3 1
    lasers 15 8 6 1
    padlock 11 9 2 2
    rcpt 2 13 4 1
    rack 17 14 5 1
    safebox 7 14
    plant 1 17
    plant 21 17
    @ 4 6 Watch desk · triage the alert
    @ 11 6 Watch desk · read the log
    @ 18 6 Watch desk · block the address
    @ 1 9 Secure racks · patch the server
    @ 17 15 Forensics bay · copy the disk
  ` },
  walmart: { text: `
    zone 1 1 11 11 :a
    ~aisle 3 2 4 1 :Robot_store
    smartshelf 1 1 5 1
    smartshelf 6 1 5 1
    ~devices 13 1 9
    gondola 1 5 4 1
    gondola 6 5 4 1 :drink
    shelfbot 3 7
    shelfbot 8 7
    fruit 1 9 3 2
    ~drone 5 8 5 3
    desk 13 4 3 1 :dual
    chair 14 5
    desk 18 4 3 1 :dual
    chair 19 5
    selfcheck 13 8 4 1
    sorter 14 13 8 2
    rcpt 2 13 4 1
    trolley 7 13 2 1
    racking 18 7 4 1
    boxes 21 16
    plant 1 17
    plant 16 16
    @ 1 6 Smart shelf · fix the stock count
    @ 7 2 Robot aisle · update the route
    @ 13 6 App desk · test the basket
    @ 13 9 Self-checkout · trace the error
    @ 15 15 Parcel line · match the orders
  ` },
  tata: { text: `
    window 1 20
    zone 8 6 8 6 :a
    carturn 9 7 5 4
    citymodel 1 3 5 3
    coil 8 1 2 2
    coil 11 1 2 2
    bar 16 1 5 1
    ~frame 4 1 3
    desk 1 8 3 1 :dual
    chair 2 9
    desk 17 4 4 1 :dual
    chair 18 5
    desk 17 8 4 1
    chair 18 9
    rcpt 2 13 4 1
    sofa 16 14 4 1
    coffee 17 16 2 1
    turbine 7 14 2 2
    plant 21 14
    plant 1 17
    plant 6 3
    @ 1 6 City model · plan the service
    @ 8 3 Steel samples · check the order
    @ 17 6 Data desk · join the tables
    @ 17 10 Client desk · write the summary
    @ 1 10 Design desk · read the sensors
  ` },
  // ── One training studio for each sector ──
  "training-healthcare": { cols: 26, text: `
    window 21
    zone 1 1 9 9 :a
    mri 1 1 5 4
    skeleton 7 1
    ~eyechart 8 1 2
    couch 11 2 3 1
    ~curtain 14 1 1 4
    couch 16 2 3 1
    ~curtain 19 1 1 4
    medtrolley 10 2
    medtrolley 15 2
    medstore 21 1 4 1
    desk 11 6 3 1
    chair 12 7
    desk 17 6 3 1
    chair 18 7
    handwash 7 6
    weigh 8 6
    ~ambulancefloor 11 9 4 7
    seats 1 10 5 1 :mix
    seats 17 10 5 1 :mix
    rcpt 2 13 5 1
    wheelchair 8 13
    heart 16 13 2 2
    bed 20 13 2 3 :2s
    plant 1 17
    plant 24 17
    @ 1 5 Scanner · get the patient ready
    @ 11 3 Couch 1 · take the history
    @ 16 3 Couch 2 · check the dressing
    @ 11 8 Clinic desk · update the record
    @ 21 2 Medicine store · check the label
  ` },
  "training-social-care": { text: `
    window 1 7 15 20
    zone 8 1 7 7 :a
    fireplace 9 1 4 1
    ~rug 8 3 7 4
    armchair 8 3 1 1 :e
    armchair 8 5 1 1 :e
    armchair 14 3 1 1 :w
    armchair 14 5 1 1 :w
    coffee 10 4 3 1
    piano 17 1 3 1
    fishtank 3 1 3 1
    bed 1 4 2 3 :2s
    walker 4 5
    dine 17 5 2 2 :plain
    chair 16 5 :e
    chair 19 5 :w
    chair 16 6 :e
    chair 19 6 :w
    plant 21 5
    planter 1 9 5 1
    planter 17 10 4 1 :veg
    tvset 10 8 3 1
    armchair 10 10 1 1
    armchair 12 10 1 1
    rcpt 2 13 4 1
    walker 7 13
    sofa 16 14 4 1
    lamp 20 14
    plant 15 14
    plant 1 17
    plant 21 17
    @ 9 7 Fireside · listen to a resident
    @ 1 7 Bedroom · follow the care plan
    @ 17 7 Dining table · check the menu
    @ 1 10 Garden beds · plan the activity
    @ 17 2 Piano · choose the sing-along
  ` },
  "training-life-sciences": { text: `
    zone 1 1 22 8 :a
    fumehood 1 1 3 1
    fumehood 5 1 3 1
    labbench 9 1 5 1
    cryo 15 1 3 1
    medstore 19 1 4 1
    labbench 1 4 6 1
    chair 3 5
    labbench 9 4 6 1 :dark
    chair 11 5
    labbench 17 4 5 1
    chair 19 5
    centrifuge 1 8 2 1
    desk 4 8 3 1 :dual
    chair 5 9
    helix 11 8 2 2
    centrifuge 16 8 2 1
    glass 19 8 3 1
    rcpt 2 13 4 1
    handwash 7 13
    sofa 16 14 4 1
    board 16 16 4 1 :maths
    plant 21 14
    plant 1 17
    cryo 7 15 2 1
    @ 1 6 Lab bench · measure the sample
    @ 1 2 Fume hood · mix it safely
    @ 9 6 Microscope · count the cells
    @ 15 2 Cold store · log the samples
    @ 4 10 Data desk · plot the trial
  ` },
  "training-environment": { text: `
    ~greenwall 1 1 9
    window 11 19
    zone 1 5 8 6 :a
    citymodel 9 4 7 3
    turbine 14 1 2 2
    drawing 1 3 3 1
    chair 2 4
    drawing 5 3 3 1
    chair 6 4
    bridge 17 4 5 1
    planter 1 7 5 1
    solar 17 7 4 2
    recycle 1 10 3 1
    desk 8 9 3 1 :plan
    chair 9 10
    desk 13 9 3 1 :plan
    chair 14 10
    rcpt 2 13 4 1
    planter 7 14 2 1
    sofa 16 14 4 1
    coffee 17 16 2 1
    plant 21 14 1 1 :tall
    plant 1 17 1 1 :tall
    plant 21 17
    @ 9 7 City model · place the turbines
    @ 1 5 Drawing board · sketch the scheme
    @ 17 5 Bridge model · check the load
    @ 1 8 Rain garden · measure the soil
    @ 17 9 Solar panel · read the output
  ` },
  "training-agriculture": { text: `
    ~barnwall 1 1 10
    window 13 17
    zone 1 1 11 8 :a
    tractor 3 3 5 3
    hay 9 2 2 1
    hay 1 2 1 1
    growrack 13 1 4 1
    growrack 18 1 4 1
    planter 13 5 4 1 :veg
    planter 18 5 4 1 :veg
    planter 13 8 4 1 :veg
    planter 18 8 3 1 :veg
    hay 1 8 3 1
    churn 5 9 2 1
    ~hens 8 8 5 3
    veg 9 12 3 1
    rcpt 2 13 4 1
    desk 16 12 3 1
    chair 17 13
    hay 20 14 2 1
    churn 7 15 2 1
    veg 16 16 4 1
    plant 1 17
    plant 21 17
    @ 3 6 Tractor · do the daily checks
    @ 13 2 Seedling racks · check the light
    @ 13 6 Vegetable beds · test the soil
    @ 1 9 Hay store · count the bales
    @ 16 14 Farm office · log the yield
  ` },
  "training-food": { text: `
    zone 1 1 14 9 :a
    vat 1 1 2 2
    vat 4 1 2 2
    vat 7 1 2 2
    drinks 10 1 2 1
    drinks 13 1 2 1
    ~menu 17 1 4
    jarline 1 5 9 2
    prep 11 5 4 1 :tops
    chair 12 6
    prep 17 4 5 1
    veg 17 7 5 1
    labbench 2 9 4 1
    desk 7 9 3 1
    chair 8 10
    icecream 12 9 3 1
    dine 17 10 2 1
    chair 16 10 :e
    chair 19 10 :w
    rcpt 2 13 4 1
    boxes 7 14
    dine 16 14 2 2
    chair 15 14 :e
    chair 18 14 :w
    chair 15 15 :e
    chair 18 15 :w
    veg 20 14 2 1
    plant 1 17
    plant 21 17
    @ 1 3 Mixing vats · follow the recipe
    @ 2 7 Jar line · check the labels
    @ 11 7 Test kitchen · adjust the flavour
    @ 2 10 Food lab · test for safety
    @ 17 5 Tasting counter · score the sample
  ` },
  "training-construction": { cols: 26, text: `
    zone 1 1 15 11 :a
    scaffold 1 1 8 1
    ~toolwall 18 1 6
    bricks 10 1 2 1
    bricks 13 1 2 1 :block
    digger 2 4 5 3
    crane 9 4 2 2
    cementmixer 13 4 2 1
    cones 8 7 2 1
    barrier 1 8 4 1
    barrier 10 8 4 1
    bricks 6 9 2 1
    desk 17 4 4 1 :plan
    chair 18 5
    workbench 17 8 4 1 :wood
    drawing 21 1 3 1
    pallets 21 6 2 1
    rcpt 2 13 5 1
    cones 8 14 1 1
    sofa 17 14 4 1
    cones 22 14 2 1
    barrier 17 16 4 1
    plant 1 17
    plant 24 17
    @ 2 2 Scaffold · sign the safety tag
    @ 2 7 Digger · walk-round check
    @ 13 5 Mixer · get the mix right
    @ 17 6 Site office · read the plan
    @ 17 9 Joinery bench · cut to size
  ` },
  "training-engineering": { text: `
    zone 7 1 10 9 :a
    ~toolwall 1 1 6
    jet 9 2 6 4
    ~frame 18 1 4 1 :b
    lathe 1 3 3 1
    chair 2 4
    lathe 1 6 3 1
    chair 2 7
    drawing 18 2 4 1
    chair 19 3
    workbench 18 6 4 1
    chair 19 7
    gears 5 8 2 2
    printer3d 1 9 2 1
    workbench 8 8 3 1
    robotarm 12 8 2 2
    desk 16 9 4 1 :plan
    chair 17 10
    rcpt 2 13 4 1
    pallets 7 14 2 1
    sofa 16 14 4 1
    coffee 17 16 2 1
    plant 21 14
    plant 1 17
    @ 10 6 Jet engine · inspect the blades
    @ 1 5 Lathe · hold the tolerance
    @ 18 4 Drawing board · update the design
    @ 18 8 Test bench · log the vibration
    @ 16 11 Design office · choose the material
  ` },
  "training-manufacturing": { cols: 26, text: `
    zone 1 1 24 8 :a
    assembly 1 2 13 2
    assembly 1 6 10 2
    panel 16 1 4 1
    panel 21 1 4 1
    racking 16 5 5 1
    pallets 22 4 2 1
    robotarm 13 6 2 2
    gears 18 8 2 2
    desk 2 10 3 1
    chair 3 11
    workbench 7 10 3 1
    pallets 11 10 1 1
    rcpt 2 14 5 1
    printer3d 8 14 2 1
    sofa 17 14 4 1
    forklift 21 15 2 2
    plant 1 17
    plant 24 14
    @ 3 4 Assembly line · watch the arms
    @ 3 8 Packing line · find the bottleneck
    @ 16 2 Control panel · read the warning
    @ 17 6 Parts store · count the stock
    @ 2 12 Quality desk · measure the part
  ` },
  "training-energy": { text: `
    zone 1 1 22 5 :a
    ~gridwall 4 1 15
    panel 4 4 5 1
    chair 6 5
    panel 14 4 5 1
    chair 16 5
    control 10 4 3 1
    chair 11 5
    battery 1 1 2 1
    battery 20 1 2 1
    turbine 2 7 2 2
    solar 5 7 4 2
    transformer 14 8 3 2
    pylon 11 8 2 2
    battery 18 8 3 1
    rcpt 2 13 4 1
    turbine 7 14 2 2
    sofa 16 14 4 1
    coffee 17 16 2 1
    plant 21 14
    plant 1 17
    plant 1 11
    @ 4 6 Control desk · balance the grid
    @ 14 6 Control desk · switch the line
    @ 5 9 Solar farm · read the output
    @ 14 10 Transformer · plan the repair
    @ 18 9 Battery bank · store the surplus
  ` },
  "training-road-transport": { text: `
    zone 1 1 13 12 :b
    ~roadfloor 5 5 4 7
    ~zebra 5 8 4 2
    bus 4 1 6 4
    trafficlight 3 7
    trafficlight 10 7
    busstop 1 4 3 1
    ~routemap 11 1 6
    ~departures 18 1 4 1 :Next_buses
    control 13 4 4 1
    chair 14 5
    chair 16 5
    desk 18 4 4 1 :dual
    chair 19 5
    tyres 1 10 3 1
    workbench 13 8 4 1
    cones 11 10 2 1
    desk 18 8 3 1
    chair 19 9
    rcpt 2 13 4 1
    trafficlight 8 14
    seats 15 14 5 1
    plant 21 14
    plant 1 17
    plant 21 17
    @ 13 6 Control room · keep the gaps even
    @ 5 6 Bus · do the first-use check
    @ 18 6 Timetable desk · fix the clash
    @ 1 5 Bus stop · help a passenger
    @ 13 9 Workshop · replace the part
  ` },
  "training-logistics": { cols: 26, text: `
    zone 1 1 24 11 :a
    van 1 1 3 3
    van 5 1 3 3
    ~departures 10 1 5 1 :Dispatch
    racking 17 1 7 1
    sorter 10 3 12 2
    racking 1 7 5 1
    forklift 8 7 2 2
    racking 17 7 6 1
    pallets 11 8 3 1
    pallets 1 10 2 1
    desk 17 10 3 1 :dual
    chair 18 11
    rcpt 2 14 5 1
    weigh 8 14
    boxes 9 14
    sofa 17 14 4 1
    coffee 18 16 2 1
    boxes 22 14
    boxes 23 14
    plant 1 17
    plant 24 17
    @ 1 5 Van bay · load in the right order
    @ 12 5 Sorting line · read the label
    @ 17 2 Racking · find the pallet
    @ 1 8 Goods in · book the delivery
    @ 17 12 Route desk · plan the round
  ` },
  "training-rail": { text: `
    zone 1 1 8 8 :a
    train 2 1 5 5
    signal 1 6
    signal 7 6
    ~departures 9 1 5 1 :Departures
    ~routemap 15 1 7
    levers 9 4 5 1
    chair 11 5
    control 16 4 5 1
    chair 17 5
    chair 19 5
    modelrail 10 8 5 3
    trackbed 1 9 4 1
    desk 17 9 3 1 :plan
    chair 18 10
    rcpt 2 13 4 1
    signal 8 13
    seats 15 14 5 1
    lamp 21 14
    plant 1 17
    plant 21 17
    @ 2 6 Platform · check the train
    @ 9 6 Signal box · set the route
    @ 16 6 Control desk · handle the delay
    @ 17 11 Track office · plan the repair
    @ 1 10 Track bed · inspect the rail
  ` },
  "training-maritime": { text: `
    zone 8 1 9 8 :a
    containers 1 1 6 2
    helm 9 2 7 1
    chair 12 3
    ~lifebuoy 17 1 3
    radar 21 1
    portcrane 1 5 4 2
    shipmodel 9 6 7 2
    desk 18 4 4 1 :dual
    chair 19 5
    desk 18 8 3 1 :plan
    chair 19 9
    containers 1 9 5 1
    anchor 8 10 2 1
    rcpt 2 13 4 1
    radar 7 14
    ~lifebuoy 20 1 1
    sofa 16 14 4 1
    coffee 17 16 2 1
    plant 21 14
    plant 1 17
    plant 14 11
    @ 9 4 Ship's bridge · hold the course
    @ 1 3 Container yard · check the seals
    @ 1 7 Port crane · lift it safely
    @ 18 6 Chart desk · plan the passage
    @ 10 8 Model tank · balance the load
  ` },
  "training-aviation": { cols: 26, text: `
    zone 1 1 8 7 :a
    cockpit 1 1 6 4
    ~departures 9 1 7 1 :Departures
    ~wscreen 17 1 4 1 :map
    ~wscreen 21 1 3 1 :line
    ~plane 9 2 8 6
    cabinseats 17 4 6 3
    checkin 9 4 5 1
    luggage 14 5
    globe 1 8 2 2
    desk 4 8 3 1 :dual
    chair 5 9
    carousel 10 8 5 3
    desk 18 9 3 1
    chair 19 10
    rcpt 2 13 5 1
    luggage 8 13
    luggage 9 15
    seats 17 14 6 1
    plant 24 14
    plant 1 17
    plant 24 17
    @ 1 5 Flight deck · run the checklist
    @ 10 5 Check-in · weigh the bag
    @ 17 7 Cabin · give the safety briefing
    @ 4 10 Flight planning · check the weather
    @ 18 11 Ground crew desk · turn it round
  ` },
  "training-software": { text: `
    zone 1 1 22 4 :a
    ~kanban 1 1 7
    ~devices 9 1 6
    ~branchwall 16 1 6 1
    desk 1 4 3 1 :dual
    chair 2 5
    desk 5 4 3 1 :dual
    chair 6 5
    desk 15 4 3 1 :laptop
    chair 16 5
    desk 19 4 3 1 :dual
    chair 20 5
    rocket 10 3 2 2
    pipeline 5 8 12 2
    beanbag 18 9 1 1 :3fb0a8
    beanbag 20 8 1 1 :f0953c
    board 1 8 3 1
    rcpt 2 13 4 1
    robot 7 14
    bar 16 14 5 1
    printer 1 11
    plant 1 17
    plant 21 17
    @ 1 6 Dev desk · read the bug report
    @ 1 2 Task board · split the story
    @ 6 10 Release line · fix the failing test
    @ 10 2 Device wall · test on a phone
    @ 19 6 Dev desk · review the change
  ` },
  "training-it-telecoms": { text: `
    zone 1 1 12 8 :a
    rack 1 1 5 1
    switchboard 7 1 5 1
    chair 9 2
    ~routemap 14 1 7
    mast 14 3 2 2
    dish 18 3 2 2
    rack 1 4 4 1
    ~cables 1 2 8 2
    desk 7 5 3 1 :dual
    chair 8 6
    reel 1 7 3 1
    repair 6 8 5 1
    chair 8 9
    dish 13 8 2 2
    desk 17 7 4 1 :dual
    chair 18 8
    phonebox 11 11
    phonebox 7 13
    rcpt 2 13 4 1
    parts 16 11 4 1
    sofa 16 14 4 1
    phonebox 21 14
    plant 1 17
    plant 21 17
    @ 1 2 Rack room · trace the fault
    @ 7 3 Old exchange · connect the call
    @ 1 8 Cable store · pick the reel
    @ 6 10 Repair bench · test the router
    @ 17 9 Network desk · watch the traffic
  ` },
  "training-data-cyber": { text: `
    zone 1 1 22 8 :a
    whiterack 1 1 6 1
    ~soc 8 1 14 2
    whiterack 1 4 4 1
    lasers 1 7 6 1
    control 9 4 5 1
    chair 10 5
    chair 12 5
    control 16 4 5 1
    chair 17 5
    chair 19 5
    shield 10 9 2 2
    holo 14 9 2 2
    desk 18 8 3 1 :dual
    chair 19 9
    rcpt 2 13 4 1
    safebox 7 13
    board 16 13 4 1 :maths
    sofa 16 15 4 1
    plant 21 13
    plant 1 17
    plant 1 11
    @ 1 5 Data vault · check who has access
    @ 9 6 Security desk · spot the phish
    @ 16 6 Security desk · read the log
    @ 18 10 Data desk · hide the personal details
    @ 16 14 Cipher board · crack the code
  ` },
  "training-finance": { text: `
    ~quotes 9 1 7 1
    zone 8 1 8 11 :a
    deposit 1 1 6 1
    teller 17 2 5 1
    column 8 1
    column 16 1
    desk 1 4 3 1 :dual
    chair 2 5
    coinsort 9 4 4 1
    desk 17 5 4 1
    chair 18 6
    coinsort 1 8 4 1
    piggy 10 8 3 2
    desk 17 9 3 1 :dual
    chair 18 10
    atm 14 5 2 1
    rcpt 2 13 4 1
    column 7 13
    sofa 16 14 4 1
    coffee 17 16 2 1
    lamp 20 14
    plant 21 14
    plant 1 17
    plant 6 8
    @ 1 6 Savings desk · work out the interest
    @ 2 2 Deposit boxes · check the signature
    @ 9 5 Coin room · balance the till
    @ 17 3 Cashier window · spot the fake note
    @ 17 7 Loans desk · test what they can afford
  ` },
  "training-legal": { text: `
    zone 6 1 12 10 :a
    judge 8 1 7 3
    lawbooks 1 1 5 1
    lawbooks 18 1 5 1
    ~ladder 20 1
    dock 6 5 2 2
    dock 18 4 4 1
    dock 18 6 4 1
    desk 9 6 3 1 :law
    chair 10 7
    desk 13 6 3 1 :law
    chair 14 7
    pew 7 9 4 1
    pew 13 9 4 1
    lawbooks 1 5 4 1
    desk 1 8 3 1 :law
    chair 2 9
    scales 19 9 2 2
    rcpt 2 13 4 1
    column 7 13
    column 15 13
    sofa 16 14 4 1
    lamp 21 14
    plant 1 17
    plant 21 17
    @ 9 4 Judge's bench · follow the ruling
    @ 9 8 Counsel's table · build the argument
    @ 1 6 Law library · find the case
    @ 1 10 Clerk's desk · check the bundle
    @ 18 7 Jury box · weigh the evidence
  ` },
  "training-public-services": { text: `
    window 2 19
    zone 7 1 10 9 :a
    ~ukmap 10 1 4
    flag 8 1
    flag 15 1
    column 6 1
    column 17 1
    council 9 4 4 4
    chair 8 5 :e
    chair 8 7 :e
    chair 13 5 :w
    chair 13 7 :w
    filing 1 3 4 1
    desk 18 4 4 1
    chair 19 5
    desk 1 7 4 1
    chair 2 8
    ballot 18 8 4 1
    dispatch 11 10 2 1
    tickets 7 13
    rcpt 2 13 4 1
    seats 15 13 6 1 :mix
    seats 15 15 6 1 :mix
    plant 8 13
    plant 1 17
    plant 21 17
    plant 6 7
    plant 17 7
    @ 9 2 Council table · brief the minister
    @ 1 4 Records · find the right form
    @ 18 6 Policy desk · weigh the options
    @ 1 9 Enquiry desk · help a resident
    @ 18 9 Polling station · count the votes
  ` },
  "training-emergency": { cols: 26, text: `
    zone 1 1 11 9 :a
    firelockers 1 1 8 1
    ~wscreen 11 1 5 1 :map
    ~wscreen 17 1 4 1 :dash
    ~wscreen 21 1 3 1 :ecg
    fireengine 2 4 7 3
    pole 12 3
    control 14 4 4 1
    chair 15 5
    chair 17 5
    control 20 4 4 1
    chair 21 5
    hoses 1 9 4 1
    cones 7 9 2 1
    couch 14 8 3 1
    medtrolley 18 8
    desk 20 8 3 1
    chair 21 9
    barrier 10 9 3 1
    rcpt 2 13 5 1
    hoses 8 14 1 1
    sofa 17 14 4 1
    coffee 18 16 2 1
    firelockers 22 14 2 1
    plant 1 17
    plant 24 17
    @ 2 2 Kit lockers · check your gear
    @ 3 7 Fire engine · test the pump
    @ 14 6 Control room · take the call
    @ 14 9 First aid · treat the casualty
    @ 1 10 Hose store · roll and stow
  ` },
  "training-education": { text: `
    window 1 20
    ~blackboard 5 1 13
    zone 5 1 13 10 :a
    desk 10 3 4 1
    globe 6 2 2 2
    abacus 15 3 2 1
    pupil 6 6 2 1
    chair 6 7
    pupil 9 6 2 1 :b
    chair 9 7
    pupil 12 6 2 1
    chair 12 7
    pupil 15 6 2 1 :b
    chair 15 7
    pupil 6 9 2 1 :b
    chair 6 10
    pupil 15 9 2 1
    chair 15 10
    bookstack 11 9 2 2
    shelf 1 3 3 1
    shelf 1 6 3 1
    beanbag 2 8 1 1 :e2574c
    beanbag 1 10 1 1 :4b9ad4
    easel 19 4 1 1 :1
    easel 21 4
    skeleton 20 7
    pencil 8 13
    rcpt 2 13 4 1
    pencil 15 13
    sofa 16 14 4 1
    coffee 17 16 2 1
    plant 1 17
    plant 21 17
    @ 9 4 Teacher's desk · plan the lesson
    @ 9 2 Blackboard · explain the method
    @ 1 7 Reading corner · choose the book
    @ 9 8 Group table · support a pupil
    @ 19 5 Art corner · give feedback
  ` },
  "training-media": { cols: 26, text: `
    zone 1 1 12 10 :a
    newsdesk 1 1 10 4
    camera 3 7 2 2
    camera 7 7 2 2
    spot 1 6
    spot 10 6 1 1 :l
    ~weather 12 1 4
    spot 16 2 1 1 :l
    radiobooth 18 1 6 4
    edit 13 5 3 1
    chair 14 6
    edit 18 7 3 1
    chair 19 8
    desk 13 9 3 1 :laptop
    chair 14 10
    desk 2 11 4 1 :dual
    chair 3 12
    rcpt 2 14 5 1
    awards 8 14 2 1
    sofa 17 14 5 1
    coffee 18 16 3 1
    director 23 14
    plant 1 17
    plant 24 17
    @ 2 5 News desk · read the bulletin
    @ 12 2 Weather wall · explain the front
    @ 19 5 Radio booth · line up the guest
    @ 13 7 Edit suite · cut the package
    @ 13 11 Newsroom · check the source
  ` },
  "training-creative-arts": { text: `
    window 1 18 20
    zone 1 1 10 11 :a
    ~colourwheel 9 1 3 3
    artshelf 4 1 4 1
    artshelf 13 1 4 1
    easel 1 4 1 1 :0
    easel 3 4 1 1 :1
    easel 5 4 1 1 :2
    statue 3 6 2 2
    easel 1 8 1 1 :4
    easel 7 7 1 1 :5
    pottery 13 4
    pottery 15 4
    kiln 17 4 2 1
    press 20 4 2 2
    paints 10 8 2 2
    desk 14 8 3 1 :laptop
    chair 15 9
    sewing 18 8 3 1
    chair 19 9
    rail 14 11 3 1
    rcpt 2 13 4 1
    easel 7 14 1 1 :3
    sofa 16 14 4 1
    coffee 17 16 2 1
    plant 21 14
    plant 1 17
    plant 21 17
    @ 2 5 Life class · draw what you see
    @ 13 5 Pottery wheel · centre the clay
    @ 19 6 Print press · mix the ink
    @ 13 10 Design desk · lay out the poster
    @ 5 2 Materials · choose the paper
  ` },
  "training-retail": { cols: 26, text: `
    zone 1 1 24 11 :a
    stall 1 1 6 1
    stall 9 1 6 1 :cheese
    stall 17 1 6 1 :fish
    fruit 1 4 4 2
    fruit 6 4 3 2
    bakery 11 4 5 1
    gondola 18 4 6 1
    gondola 1 8 6 1 :bread
    rail 9 7 3 1
    rail 13 7 3 1
    gondola 18 8 5 1 :drink
    till 7 10 4 1
    till 13 10 4 1
    rcpt 2 14 5 1
    trolley 8 14 2 1
    stall 17 13 5 1
    planogram 17 16 4 1
    boxes 22 16
    plant 1 17
    plant 24 17
    @ 1 6 Fruit stall · rotate the stock
    @ 11 5 Bakery · set the price
    @ 17 2 Fish counter · keep it chilled
    @ 13 11 Checkout · handle the refund
    @ 1 9 Shop floor · build the display
  ` },
  "training-hospitality": { cols: 26, text: `
    ~keywall 8 1 7
    zone 7 1 9 16 :a
    hoteldesk 8 3 7 1
    hotelbed 1 2 4 4
    lampbed 5 2
    piano 18 1 4 1
    dine 18 4 2 1 :plain
    chair 17 4 :e
    chair 20 4 :w
    dine 22 4 2 1 :plain
    chair 21 4 :e
    dine 18 7 2 1 :plain
    chair 17 7 :e
    chair 20 7 :w
    bar 1 8 5 1
    fountain 10 7 3 3
    ~chandelier 10 4 3 3
    luggage 7 6
    luggage 16 9
    prep 19 9 4 1
    rcpt 2 13 4 1
    column 7 13
    column 16 13
    sofa 18 14 4 1
    coffee 19 16 2 1
    luggage 8 15
    lamp 22 14
    plant 1 17
    plant 24 17
    @ 9 4 Front desk · check the guest in
    @ 1 6 Show bedroom · make it perfect
    @ 18 5 Restaurant · take the booking
    @ 1 9 Lobby bar · serve the order
    @ 19 10 Kitchen pass · check the allergens
  ` },
  "training-sport": { text: `
    zone 1 1 10 11 :a
    ~court 1 1 10 9
    hoop 5 1 2 1
    climbwall 12 1 8 1
    treadmill 12 4 3 2
    weights 16 4 3 1
    pingpong 12 8 3 2
    balls 17 8 4 1
    goal 1 10 4 1
    bikestand 20 5 2 2
    tents 7 10 3 2
    rcpt 2 13 4 1
    bikes 7 14 2 1
    rail 16 13 4 1
    sofa 16 15 4 1
    cooler 21 13
    plant 1 17
    plant 21 17
    @ 4 5 Court · plan the session
    @ 13 2 Climbing wall · check the harness
    @ 12 6 Fitness test · read the heart rate
    @ 16 5 Weights · correct the technique
    @ 17 9 Kit store · size the equipment
  ` },
};

/** The maker workshop where players run their own business: a café, a workshop and a studio under one roof. */
export const VENTURE_PLAN: Plan = { cols: 30, rows: 21, text: `
  zone 1 1 8 10 :a
  zone 9 1 12 11 :b
  zone 21 1 8 10 :c
  ~menu 2 1 5
  bar 2 2 5 1
  drinks 7 1 1 1
  dine 2 6 2 1 :plain
  chair 1 6 :e
  chair 4 6 :w
  dine 6 8 2 1 :plain
  chair 5 8 :e
  chair 8 8 :w
  icecream 1 9 2 1
  ~toolwall 10 1 10
  workbench 10 2 4 1 :wood
  workbench 16 2 4 1
  tablesaw 9 5 2 1
  printer3d 18 5 3 1
  bikestand 10 8 2 2
  robotarm 18 8 2 2
  ~drone 12 5 6 4
  crane 14 7 2 2
  ~stickywall 22 1 4
  ~colourwheel 26 1 2.6 2.6
  desk 21 3 3 1 :laptop
  chair 22 4
  easel 26 4 1 1 :0
  easel 28 4 1 1 :1
  sewing 25 7 3 1
  chair 26 8
  rail 21 8 3 1
  pottery 28 9
  rcpt 3 14 5 1
  board 9 13 3 1
  stall 18 13 4 1 :cheese
  stall 23 13 4 1
  stall 20 17 4 1 :bread
  bulb 14 12 2 2
  pallets 1 13 1 1
  sofa 3 17 4 1
  planter 8 17 2 1
  plant 28 19
  plant 1 19
  plant 28 12
` };

/** Verified employers' offices: one plan for each kind of business, varied by the company's own seed. */
const OFFICE_BASE = `
  zone 17 1 8 7 :a
  glass 16 1 1 3
  glass 16 5 1 3
  meet 18 3 5 2
  chair 17 3 :e
  chair 23 4 :w
  chair 19 2 :s
  chair 21 2 :s
  chair 19 5
  chair 21 5
  ~wscreen 18 1 4 1 :dash
  rcpt 3 13 5 1
  ~rug 17 12 7 5
  sofa 18 13 4 1
  coffee 19 15 2 1
  armchair 23 15 1 1 :w
  lamp 23 13
  plant 1 17
  plant 24 17
  plant 24 1
`;
const OFFICE_THEMES: Record<string, { text: string; heroes: string[] }> = {
  technology: { heroes: ["rocket", "duck", "gears"], text: `
    ~branchwall 1 1 8 1
    ~kanban 10 1 5 1
    desk 1 3 3 1 :dual
    chair 2 4
    desk 5 3 3 1 :dual
    chair 6 4
    desk 11 3 3 1 :laptop
    chair 12 4
    desk 1 6 3 1 :dual
    chair 2 7
    desk 5 6 3 1 :dual
    chair 6 7
    beanbag 11 6 1 1 :f0b63f
    beanbag 13 6 1 1 :3fb0a8
    rack 1 10 4 1
    whiterack 6 10 3 1` },
  finance: { heroes: ["bigcoin", "pie", "globe"], text: `
    ~quotes 1 1 8 1
    filing 10 1 5 1
    desk 1 3 4 1 :trade
    chair 2 4
    desk 6 3 4 1 :trade
    chair 7 4
    desk 1 6 3 1 :dual
    chair 2 7
    desk 5 6 3 1
    chair 6 7
    bars3d 10 5 4 2
    safebox 1 9 2 1
    lawbooks 5 10 4 1` },
  creative: { heroes: ["paints", "bulb", "duck"], text: `
    ~colourwheel 1 1 2.6 2.6
    ~stickywall 5 1 4
    artshelf 10 1 5 1
    desk 1 4 3 1 :laptop
    chair 2 5
    desk 5 4 3 1 :dual
    chair 6 5
    easel 10 4 1 1 :0
    easel 12 4 1 1 :1
    easel 14 4 1 1 :2
    camera 10 6 2 2
    spot 13 7
    printer3d 1 8 2 1
    sewing 5 8 3 1` },
  logistics: { heroes: ["crane", "globe", "gears"], text: `
    racking 1 1 6 1
    ~departures 8 1 4 1 :Dispatch
    pallets 13 1 2 1
    sorter 1 3 9 2
    desk 11 4 3 1 :dual
    chair 12 5
    racking 1 7 5 1
    forklift 7 7 2 2
    pallets 10 7 1 1
    weigh 14 7` },
  science: { heroes: ["helix", "holo", "heart"], text: `
    fumehood 1 1 3 1
    labbench 5 1 5 1
    cryo 11 1 3 1
    labbench 1 4 6 1
    chair 3 5
    labbench 8 4 6 1 :dark
    chair 10 5
    centrifuge 1 8 2 1
    desk 4 7 3 1 :dual
    chair 5 8
    medstore 8 8 3 1` },
  hospitality: { heroes: ["bigpizza", "vat", "fountain"], text: `
    ~menu 1 1 4
    prep 1 2 5 1 :tops
    drinks 7 1 2 1
    bakery 10 1 5 1
    bar 1 5 5 1
    dine 8 4 2 1 :plain
    chair 7 4 :e
    chair 10 4 :w
    dine 13 4 2 1 :plain
    chair 12 4 :e
    desk 1 8 3 1
    chair 2 9
    dine 8 7 2 1 :plain
    chair 7 7 :e
    chair 10 7 :w` },
  retail: { heroes: ["bulb", "pie", "globe"], text: `
    gondola 1 1 6 1
    stall 9 1 5 1
    fruit 1 4 3 2
    rail 5 4 3 1
    rail 9 4 3 1
    gondola 1 7 4 1 :drink
    desk 6 7 3 1 :laptop
    chair 7 8
    till 11 7 4 1
    trolley 1 10 2 1` },
};
const EXTRAS = ["arcade 9 14 2 1", "bikes 9 15 2 1", "printer 9 13", "cooler 9 13", "recycle 9 15 2 1"];

export function officePlan(theme: string, seed: number): Plan {
  const kind = OFFICE_THEMES[theme] ?? OFFICE_THEMES.technology, mirrored = seed % 2 === 1, cols = 26;
  const hero = kind.heroes[(seed >>> 3) % 3], flip: Record<string, string> = { ":e": ":w", ":w": ":e", ":s": ":s", ":n": ":n" };
  const lines = `${OFFICE_BASE}\n${kind.text}\n${hero} 12 9 2 2\n${EXTRAS[(seed >>> 7) % 5]}\nplant ${1 + ((seed >>> 11) % 2)} ${11 + ((seed >>> 13) % 2)} 1 1 :tall`.split("\n");
  return { cols, rows: 19, text: !mirrored ? lines.join("\n") : lines.map((line) => {
    const [kindOf, x, y, w = "1", d = "1", ...opt] = line.trim().split(/\s+/);
    if (!kindOf) return "";
    if (w.startsWith(":")) return `${kindOf} ${cols - 1 - Number(x)} ${y} 1 1 ${kindOf === "chair" || kindOf === "armchair" ? (flip[w] ?? w) : w}`;
    return `${kindOf} ${cols - Number(x) - Number(w)} ${y} ${w} ${d} ${opt.map((o) => (kindOf === "armchair" ? (flip[o] ?? o) : o)).join(" ")}`;
  }).join("\n") };
}
