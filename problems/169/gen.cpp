#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*173);
if(t==1){puts("7\n3 5 1 5 3 2 1");return 0;}
if(t==2){puts("1\n0");return 0;}
if(t==3){puts("4\n1 2 3 4");return 0;}
int n=t<6?50:1000000;vector<int>a(n);
if(t==6||t==7){iota(a.begin(),a.end(),0);shuffle(a.begin(),a.end(),r);if(t==7)a[n-1]=a[n-2];}
else for(auto&x:a)x=r()%(t<6?100:t==8?1000001:3000)+(t==10?997000:0);
printf("%d\n",n);for(int x:a)printf("%d ",x);puts("");}
