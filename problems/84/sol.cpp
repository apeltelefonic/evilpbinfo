#include <bits/stdc++.h>
using namespace std;
int main(){ string s; cin>>s; string st; bool ok=true; for(char ch:s){ if(ch=='('||ch=='['||ch=='{') st+=ch; else { char o=ch==')'?'(':ch==']'?'[':'{'; if(st.empty()||st.back()!=o){ok=false;break;} st.pop_back(); } } puts(ok&&st.empty()?"DA":"NU"); }
