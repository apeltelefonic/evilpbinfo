#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*773);
if(t==1){puts("4 4\n1 2\n2 3\n3 4\n4 1");return 0;}
if(t==2){puts("1 1\n1 1");return 0;}
if(t==3){puts("3 2\n1 2\n2 3");return 0;}
int n=t<5?10:200000,m=t<5?8:t==5?n-1:200000;vector<pair<int,int>>e;
vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);
if(t==5||t==6){for(int i=1;i<n&&(int)e.size()<m;i++)e.push_back({p[i],p[r()%i]});shuffle(e.begin(),e.end(),r);if(t==6){e.resize(n-1);e.push_back({p[0],p[n-1]});}}
else if(t==7){for(int i=1;i<n;i++)e.push_back({p[i],p[r()%i]});shuffle(e.begin(),e.end(),r);e.insert(e.begin()+n/2,e[0]);e.resize(m);}
else for(int i=0;i<m;i++)e.push_back({(int)(r()%n)+1,(int)(r()%n)+1});
printf("%d %d\n",n,(int)e.size());for(auto&x:e)printf("%d %d\n",x.first,x.second);}
