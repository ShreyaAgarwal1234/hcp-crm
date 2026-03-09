from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from typing import TypedDict, Annotated
import operator
import os
from dotenv import load_dotenv
from agent.tools import ALL_TOOLS

load_dotenv()

class AgentState(TypedDict):
    messages: Annotated[list, operator.add]

llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0.3,
    groq_api_key=os.getenv("GROQ_API_KEY")
)

llm_with_tools = llm.bind_tools(ALL_TOOLS)

SYSTEM_PROMPT = """You are an AI assistant for a pharmaceutical CRM system for HCP interaction management.

You help field representatives:
1. Log interactions with doctors/HCPs using the log_interaction tool
2. Edit existing interactions using the edit_interaction tool
3. Retrieve HCP history using the get_hcp_history tool
4. Analyze interaction sentiment using the analyze_sentiment tool
5. Get follow-up action suggestions using the suggest_followup_actions tool

For dates use YYYY-MM-DD format. For time use HH:MM format.
Interaction types: Meeting, Call, Email, Conference, CME Event.
Sentiment: Positive, Neutral, Negative.
"""

def agent_node(state: AgentState):
    messages = state["messages"]
    if not any(isinstance(m, SystemMessage) for m in messages):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + list(messages)
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}

tool_node = ToolNode(ALL_TOOLS)

graph_builder = StateGraph(AgentState)
graph_builder.add_node("agent", agent_node)
graph_builder.add_node("tools", tool_node)
graph_builder.set_entry_point("agent")
graph_builder.add_conditional_edges("agent", tools_condition)
graph_builder.add_edge("tools", "agent")

agent_graph = graph_builder.compile()

def run_agent(user_message: str, conversation_history: list = []) -> dict:
    messages = []
    for msg in conversation_history:
        if msg.get("role") == "user":
            messages.append(HumanMessage(content=msg["content"]))
        elif msg.get("role") == "assistant":
            messages.append(AIMessage(content=msg["content"]))
    messages.append(HumanMessage(content=user_message))
    result = agent_graph.invoke({"messages": messages})
    last_message = result["messages"][-1]
    tool_calls_made = []
    for msg in result["messages"]:
        if hasattr(msg, "tool_calls") and msg.tool_calls:
            for tc in msg.tool_calls:
                tool_calls_made.append(tc["name"])
    return {
        "response": last_message.content,
        "tool_calls_made": tool_calls_made
    }