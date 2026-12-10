#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*1051);
if(t==1){puts("2\n0 0 2 2 0 2 2 0\n0 0 1 1 2 2 3 3");return 0;}
int q=t<4?40:100000;long long L=t<4?4:t<6?20:1000000000;printf("%d\n",q);
for(int i=0;i<q;i++){long long p[8];do{for(auto&x:p)x=(long long)(r()%(2*L+1))-L;
 if(i%3==1){long long dx=(long long)(r()%5)-2,dy=(long long)(r()%5)-2;long long k1=(long long)(r()%7)-3,k2=(long long)(r()%7)-3;p[2]=p[0]+dx*((long long)(r()%3)+1);p[3]=p[1]+dy*((long long)(r()%3)+1);p[4]=p[0]+dx*k1;p[5]=p[1]+dy*k1;p[6]=p[0]+dx*k2;p[7]=p[1]+dy*k2;}
 if(i%3==2){p[4]=p[2];p[5]=p[3];}
 bool bad=false;for(auto x:p)if(x>L||x<-L)bad=true;if(bad)continue;}while((p[0]==p[2]&&p[1]==p[3])||(p[4]==p[6]&&p[5]==p[7])||[&]{for(auto x:p)if(x>L||x<-L)return true;return false;}());
 printf("%lld %lld %lld %lld %lld %lld %lld %lld\n",p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7]);}}
