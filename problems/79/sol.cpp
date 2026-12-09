#include <bits/stdc++.h>
using namespace std;
int main(){ map<string,int> m; string w; while(cin>>w) m[w]++; string o; for(auto&p:m){ o+=p.first; o+=' '; o+=to_string(p.second); o+='\n'; } fputs(o.c_str(),stdout); }
