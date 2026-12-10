#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*577);
if(t==1){puts("3 3\n1 2 1\n2 3 -2\n3 1 0");return 0;}
if(t==2){puts("1 1\n1 1 -1");return 0;}
if(t==3){puts("2 2\n1 2 5\n2 1 -5");return 0;}
int n=t<5?8:2000,m=t<5?12:5000;vector<array<long long,3>>e;
// potentiale: costuri reduse nenegative => fara ciclu negativ
vector<long long>pot(n+1);for(auto&x:pot)x=r()%1000000;
for(int i=0;i<m;i++){int x=r()%n+1,y=r()%n+1;long long w=r()%1000+pot[y]-pot[x];if(w>1000000)w=1000000;if(w<-1000000)w=-1000000;if(w<pot[y]-pot[x])w=pot[y]-pot[x]+1;e.push_back({x,y,w});}
for(auto&x:e){if(x[2]>1000000||x[2]<-1000000){x[2]=max(-1000000LL,min(1000000LL,x[2]));}}
if(t==5||t==7||t==9){int L=t==5?3:t==7?n:50;vector<int>cyc(L);for(auto&x:cyc)x=r()%n+1;long long w=min(1000,1000000/L);for(int i=0;i<L;i++){e[i]={cyc[i],cyc[(i+1)%L],i?w:-w*(L-1)-1};}}
if(t==10){for(int i=0;i<n-1&&i<m;i++)e[i]={i+1,i+2,-1000000};e[n-1]={n,1,1000000LL*0+999999};}
shuffle(e.begin(),e.end(),r);
bool bad=false;for(auto&x:e)if(x[2]>1000000||x[2]<-1000000)bad=true;if(bad)return 1;
printf("%d %d\n",n,(int)e.size());for(auto&x:e)printf("%lld %lld %lld\n",x[0],x[1],x[2]);}
