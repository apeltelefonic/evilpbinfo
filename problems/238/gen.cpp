#include <bits/stdc++.h>
using namespace std;

vector<pair<int,int>> rgraph(mt19937&r,int n,int m,bool conn,bool directed=false){set<pair<int,int>>s;vector<pair<int,int>>e;
 if(conn){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);for(int i=1;i<n;i++){int a=p[i],b=p[r()%i];if(!directed&&a>b)swap(a,b);s.insert({a,b});e.push_back({a,b});}}
 while((int)e.size()<m){int a=r()%n+1,b=r()%n+1;if(a==b)continue;if(!directed&&a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b});}
 shuffle(e.begin(),e.end(),r);if(!directed)for(auto&x:e)if(r()%2)swap(x.first,x.second);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*571);
if(t==1){puts("4 4\n1 2 1\n2 4 1\n1 3 0\n3 4 1");return 0;}
if(t==2){puts("1 0");return 0;}
if(t==3){puts("3 1\n1 2 0");return 0;}
int n=t<5?10:200000;vector<pair<int,int>>e;
if(t==5||t==6){for(int i=1;i<n;i++)e.push_back({i,i+1});for(int i=0;i<100000;i++){int a=r()%n+1,b=min(n,a+(int)(r()%50)+2);e.push_back({a,b});}}
else e=rgraph(r,n,t<5?20:300000,false,true);
printf("%d %d\n",n,(int)e.size());for(size_t i=0;i<e.size();i++){int w=t==5?(i<(size_t)n-1?0:1):t==6?(i<(size_t)n-1?1:0):t==9?1:t==10?0:(int)(r()%2);printf("%d %d %d\n",e[i].first,e[i].second,w);}}
