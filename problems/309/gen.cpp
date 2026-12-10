#include <bits/stdc++.h>
using namespace std;

// poligon simplu stelat: unghiuri cu pas minim, raze aleatoare
vector<pair<long long,long long>> star(mt19937&r,int n,long long R){vector<pair<long long,long long>>p;set<pair<long long,long long>>s;double base=(r()%1000)/1000.0;
 for(int i=0;i<n;i++){double a=(i+base+0.4*((r()%1000)/1000.0-0.5))*2*3.14159265358979323846/n;double rad=R*(0.3+0.7*((r()%1000)/1000.0));long long x=llround(rad*cos(a)),y=llround(rad*sin(a));if(s.insert({x,y}).second)p.push_back({x,y});}return p;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1049);
if(t==1){puts("4\n0 0\n4 0\n4 3\n0 3");return 0;}
if(t==2){puts("3\n0 0\n1 0\n0 1");return 0;}
if(t==3){puts("4\n-1000000 -1000000\n1000000 -1000000\n1000000 1000000\n-1000000 1000000");return 0;}
int n=t<6?10:100000;long long R=t<6?50:1000000;auto p=star(r,n,R);if(t%2)reverse(p.begin(),p.end());
printf("%d\n",(int)p.size());for(auto&q:p)printf("%lld %lld\n",q.first,q.second);}
