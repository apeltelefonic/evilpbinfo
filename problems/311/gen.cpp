#include <bits/stdc++.h>
using namespace std;

// poligon simplu stelat: unghiuri cu pas minim, raze aleatoare
vector<pair<long long,long long>> star(mt19937&r,int n,long long R){vector<pair<long long,long long>>p;set<pair<long long,long long>>s;double base=(r()%1000)/1000.0;
 for(int i=0;i<n;i++){double a=(i+base+0.4*((r()%1000)/1000.0-0.5))*2*3.14159265358979323846/n;double rad=R*(0.3+0.7*((r()%1000)/1000.0));long long x=llround(rad*cos(a)),y=llround(rad*sin(a));if(s.insert({x,y}).second)p.push_back({x,y});}return p;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1061);
if(t==1){puts("4 3\n0 0\n4 0\n4 4\n0 4\n2 2\n4 2\n5 5");return 0;}
vector<pair<long long,long long>>p;
if(t==2){p={{0,0},{10,0},{10,10},{5,3},{0,10}};}
else if(t==3){int k=10;for(int i=0;i<k;i++){p.push_back({2*i,0});}p.push_back({2*k,0});p.push_back({2*k,10});for(int i=k;i>0;i--){p.push_back({2*i-1,10});p.push_back({2*i-1,2});p.push_back({2*i-2,2});p.push_back({2*i-2,10});}
 vector<pair<long long,long long>>u;for(auto&x:p)if(u.empty()||u.back()!=x)u.push_back(x);p=u;}
else{int n=t<6?12:1000;p=star(r,n,t<6?20:1000000);}
long long L=t<6?25:1000000;int q=t<4?40:1000;printf("%d %d\n",(int)p.size(),q);for(auto&x:p)printf("%lld %lld\n",x.first,x.second);
for(int i=0;i<q;i++){long long x,y;if(i%4==0){auto a=p[r()%p.size()];x=a.first;y=a.second;}else if(i%4==1){int k=r()%p.size();auto a=p[k],b=p[(k+1)%p.size()];long long g=__gcd(llabs(a.first-b.first),llabs(a.second-b.second));if(g==0)g=1;long long s=r()%(g+1);x=a.first+(b.first-a.first)/g*s;y=a.second+(b.second-a.second)/g*s;}else{x=(long long)(r()%(2*L+1))-L;y=(long long)(r()%(2*L+1))-L;if(t>=6&&i%4==3){x/=3;y/=3;}}printf("%lld %lld\n",x,y);}}
