#include <bits/stdc++.h>
using namespace std;
vector<pair<int,int>> rdag(mt19937&r,int n,int m,int span){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);set<pair<int,int>>s;vector<pair<int,int>>e;int tries=0;
 while((int)e.size()<m&&tries<20*m+100){tries++;int i=r()%n,j=span?min(n-1,i+1+(int)(r()%span)):(int)(r()%n);if(i==j)continue;if(i>j)swap(i,j);if(s.insert({p[i],p[j]}).second)e.push_back({p[i],p[j]});}
 shuffle(e.begin(),e.end(),r);return e;}
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*911);
if(t==1){puts("3 3\n1 2\n2 3\n3 1");return 0;}
if(t==2){puts("1 1\n1 1");return 0;}
int n=t<5?10:100000;vector<pair<int,int>>e;
if(t==8){for(int i=1;i<n;i++)e.push_back({i,i+1});e.push_back({n,1});shuffle(e.begin(),e.end(),r);}
else{e=rdag(r,n,t<5?12:t==5?n-1:t==6?100000:200000,t==5?1:0);
 if(t==4||t==6){auto x=e[r()%e.size()];e.push_back({x.second,x.first});shuffle(e.begin(),e.end(),r);}
 if(t==10){int a=r()%n+1;e.push_back({a,a});shuffle(e.begin(),e.end(),r);}}
printf("%d %d\n",n,(int)e.size());for(auto&x:e)printf("%d %d\n",x.first,x.second);}
