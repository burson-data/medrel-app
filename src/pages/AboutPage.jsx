import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Info, HelpCircle, Users } from 'lucide-react';

const AboutPage = () => {
  return (
    <>
      <Helmet>
        <title>About - Media Pulse</title>
        <meta name="description" content="Learn more about the Media Pulse application." />
      </Helmet>
      <div className="min-h-screen pt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="container mx-auto px-6"
        >
          <div className="mb-12 text-center">
            <h1 className="text-5xl font-bold gradient-text mb-4">
              About Media Pulse
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Your integrated solution for modern media relations management.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center text-2xl">
                  <Info className="mr-3 h-6 w-6 text-primary" />
                  About The Application
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>
                  <strong>Media Pulse</strong> is a sophisticated application designed to revolutionize how media relations professionals manage journalist databases, organize events, and track media coverage.
                </p>
                <p>
                  With intuitive features for contact management, event scheduling, invitation dispatch, and coverage monitoring, Media Pulse serves as the command center for all your media relations activities.
                </p>
                <p className="pt-4 font-semibold text-white">
                  This application was proudly built by the <span className="gradient-text">Burson Indonesia Data Team</span>.
                </p>
              </CardContent>
            </Card>

            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center text-2xl">
                  <Users className="mr-3 h-6 w-6 text-primary" />
                  Development Team
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>
                  This application was developed by the in-house data team at Burson Indonesia, dedicated to creating innovative, data-driven solutions for strategic communication needs.
                </p>
                {/* You can add team member names here if desired */}
              </CardContent>
            </Card>
          </div>

          <div className="mt-12">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center text-2xl">
                  <HelpCircle className="mr-3 h-6 w-6 text-primary" />
                  How to Use & FAQ
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="item-1">
                    <AccordionTrigger>How do I add a new journalist?</AccordionTrigger>
                    <AccordionContent>
                      Navigate to the "Journalists" page, then click the "Add Journalist" button. Fill in the required details in the form that appears. You can add multiple media outlets and desks for each journalist.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-2">
                    <AccordionTrigger>How do I create and manage events?</AccordionTrigger>
                    <AccordionContent>
                      Go to the "Event Manager" page. You can view all events in a calendar format. Click the "Create Event" button to make a new event. Once an event is created, click on it in the calendar to go to its detail page, where you can invite journalists and track coverage.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-3">
                    <AccordionTrigger>How do I invite journalists to an event?</AccordionTrigger>
                    <AccordionContent>
                      From the event detail page, open the "Journalists" tab. Click the dropdown menu (three vertical dots) and select "Invite Journalists". A panel will appear where you can search, filter, and select journalists from your database to invite to the event.
                    </AccordionContent>
                  </AccordionItem>
                   <AccordionItem value="item-4">
                    <AccordionTrigger>Can I send calendar invitations?</AccordionTrigger>
                    <AccordionContent>
                      Yes. When you send email invitations from the event detail page, the application will automatically attach a calendar invitation file (.ics) that can be imported into Google Calendar, Outlook, and other calendar applications.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-5">
                    <AccordionTrigger>What are Media Groups?</AccordionTrigger>
                    <AccordionContent>
                      Media Groups are a feature to group multiple media outlets under a single parent company (e.g., Kompas Gramedia Group, MNC Group). You can manage these groups on the "Media" page via the "Manage Groups" button.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default AboutPage;
