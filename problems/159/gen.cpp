#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*113);
if(t==1){puts("5\n2 3 1 5 4");return 0;}
if(t==2){puts("1\n1");return 0;}
int n=t<5?10:1000000;vector<int>p(n);iota(p.begin(),p.end(),1);
if(t==5){}else if(t==6)reverse(p.begin(),p.end());else if(t==7){for(int i=0;i<n;i++)p[i]=i+2>n?1:i+2;}else shuffle(p.begin(),p.end(),r);
printf("%d\n",n);for(int x:p)printf("%d ",x);puts("");}
