#include <bits/stdc++.h>
using namespace std;

// graf aleator conex/neconex, fara muchii multiple si bucle
vector<pair<int,int>> rgraph(mt19937&r,int n,int m,bool conn){set<pair<int,int>>s;vector<pair<int,int>>e;
 if(conn){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);for(int i=1;i<n;i++){int a=p[i],b=p[r()%i];if(a>b)swap(a,b);s.insert({a,b});e.push_back({a,b});}}
 while((int)e.size()<m){int a=r()%n+1,b=r()%n+1;if(a==b)continue;if(a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b});}
 shuffle(e.begin(),e.end(),r);for(auto&x:e)if(r()%2)swap(x.first,x.second);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*541);
if(t==1){puts("5 4 2\n1 2\n2 3\n3 1\n4 5");return 0;}
if(t==2){puts("1 0 1");return 0;}
int n=t<5?10:100000;vector<pair<int,int>>e;
if(t==5){for(int i=1;i<n;i++)e.push_back({i,i+1});}else if(t==6){for(int i=1;i<n;i++)e.push_back({i+1,i});}else e=rgraph(r,n,t<5?12:t==7?100000:t==8?150000:200000,false);
int x=t==5||t==6?1:r()%n+1;printf("%d %d %d\n",n,(int)e.size(),x);for(auto&p:e)printf("%d %d\n",p.first,p.second);}
