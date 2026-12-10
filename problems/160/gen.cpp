#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*127);
if(t==1){puts("5\n5 1 4 1 3\n3\n0 1 4");return 0;}
int n=t<4?20:200000,q=n;long long L=t<4?10:t<6?1000:1000000000;
printf("%d\n",n);for(int i=0;i<n;i++)printf("%lld ",(long long)(r()%(2*L+1))-L);printf("\n%d\n",q);
for(int i=0;i<q;i++)printf("%lld ",(long long)(r()%(2*L+3))-L-1);puts("");}
