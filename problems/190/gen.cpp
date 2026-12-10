#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*283);
if(t==1){puts("3 4 2\n1 1\n2 3");return 0;}
if(t==2){puts("1 1 1\n1 1");return 0;}
if(t==3){puts("1000000000 1000000000 1\n5 5");return 0;}
long long n=t<6?50:1000000000,m=t<6?40:1000000000;int k=t<6?30:100000;if(t==4){n=1000;m=100000;}if(t==9){n=100000;m=1000000000;}
set<pair<long long,long long>>s;while((int)s.size()<k){long long x=r()%n+1,y=r()%m+1;if(t==9)x=s.size()+1;if(t==10){x=r()%500+1;y=r()%500+1;}s.insert({x,y});}
printf("%lld %lld %d\n",n,m,k);for(auto&p:s)printf("%lld %lld\n",p.first,p.second);}
